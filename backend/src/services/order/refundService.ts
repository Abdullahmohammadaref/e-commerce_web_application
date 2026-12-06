/**
 * @file refundService.ts
 * @description Idempotent order refund ledger engine supporting Moyasar full/partial refunds
 * (with gateway verification before refund to prevent retry double-refunds), manual fallback
 * modes (bank_transfer, store_credit, cash_at_store), sequential CN-000001+ credit notes, and staff alerts.
 */

import crypto from 'node:crypto';
import OrderModel from '../../models/order.model.ts';
import type {
  CreditNoteSnapshot,
  IOrder,
  OrderStatus,
  RefundLedgerEntry,
  RefundMode,
} from '../../types/order.ts';
import { EmailService } from '../email/EmailService.ts';
import { ZatcaInvoiceService } from '../invoice/ZatcaInvoiceService.ts';
import { PaymentService } from '../payment/PaymentService.ts';
import { StockReservationService } from './stockReservationService.ts';

function roundMoney(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export interface RefundRequestParams {
  orderId: string;
  amountSar?: number;
  mode: RefundMode;
  reason: string;
  reference?: string;
  restock?: boolean;
  cancelOrder?: boolean;
  actor: {
    id?: string;
    email?: string;
    role: string;
  };
}

export interface RefundExecutionResult {
  ok: boolean;
  httpStatus: number;
  message: string;
  code?: string;
  order?: IOrder;
  refund?: RefundLedgerEntry;
  creditNote?: CreditNoteSnapshot;
}

const POST_DISPATCH_STATUSES: ReadonlyArray<OrderStatus> = [
  'shipped',
  'delivery_failed',
  'delivered',
];

export class RefundService {
  static async refundOrderPayment(params: RefundRequestParams): Promise<RefundExecutionResult> {
    const orderDoc = await OrderModel.findById(params.orderId);
    if (!orderDoc) {
      return { ok: false, httpStatus: 404, code: 'ORDER_NOT_FOUND', message: 'Order not found' };
    }

    const isManagerOrAdmin = ['manager', 'admin'].includes(params.actor.role);
    if (POST_DISPATCH_STATUSES.includes(orderDoc.status) && !isManagerOrAdmin) {
      return {
        ok: false,
        httpStatus: 403,
        code: 'MANAGER_REQUIRED',
        message: 'Manager authorization is required to refund shipped, delivery_failed, or delivered orders',
      };
    }

    if (
      orderDoc.payment.status === 'pending' ||
      orderDoc.payment.status === 'failed' ||
      orderDoc.payment.status === 'cancelled'
    ) {
      return {
        ok: false,
        httpStatus: 400,
        code: 'ORDER_NOT_PAID',
        message: `Cannot refund an order whose payment status is ${orderDoc.payment.status}`,
      };
    }

    if (orderDoc.payment.status === 'pay_on_collection') {
      return {
        ok: false,
        httpStatus: 400,
        code: 'UNCOLLECTED_PAY_AT_STORE',
        message: 'Pay-at-store order has not been paid yet; cancel the order instead of refunding',
      };
    }

    const totalHalalas = orderDoc.pricing.totalHalalas;
    let alreadyRefundedHalalas = Math.max(0, Number(orderDoc.payment.refundedHalalas || 0));

    // Re-check live gateway state before issuing a gateway refund to prevent double refunds on retry
    if (params.mode === 'gateway') {
      if (orderDoc.payment.provider === 'store_counter') {
        return {
          ok: false,
          httpStatus: 400,
          code: 'USE_MANUAL_REFUND',
          message: 'Store counter payments must be refunded using manual mode (cash_at_store, bank_transfer, or store_credit)',
        };
      }
      if (!orderDoc.payment.transactionId) {
        return {
          ok: false,
          httpStatus: 400,
          code: 'MISSING_TRANSACTION_ID',
          message: 'Order has no gateway transaction ID to refund',
        };
      }

      const provider = PaymentService.forProvider(orderDoc.payment.provider);
      const liveCheck = await provider.verifyPayment(orderDoc.payment.transactionId, {
        orderId: String(orderDoc._id),
        orderNumber: orderDoc.orderNumber,
        expectedAmountHalalas: totalHalalas,
        currency: 'SAR',
        ...(orderDoc.payment.intentId ? { intentId: orderDoc.payment.intentId } : {}),
      });

      if (liveCheck.refundedHalalas > alreadyRefundedHalalas) {
        alreadyRefundedHalalas = liveCheck.refundedHalalas;
        orderDoc.payment.refundedHalalas = alreadyRefundedHalalas;
        orderDoc.payment.refundedAmount = roundMoney(alreadyRefundedHalalas / 100);
      }
    }

    const remainingHalalas = Math.max(0, totalHalalas - alreadyRefundedHalalas);
    if (remainingHalalas <= 0) {
      orderDoc.payment.status = 'refunded';
      orderDoc.payment.refundError = '';
      await orderDoc.save();
      return {
        ok: false,
        httpStatus: 409,
        code: 'ALREADY_REFUNDED',
        message: 'Order has already been fully refunded',
        order: orderDoc.toObject(),
      };
    }

    const requestedHalalas =
      params.amountSar !== undefined
        ? Math.round(Number(params.amountSar) * 100)
        : remainingHalalas;

    if (!Number.isFinite(requestedHalalas) || requestedHalalas <= 0) {
      return {
        ok: false,
        httpStatus: 400,
        code: 'INVALID_REFUND_AMOUNT',
        message: 'Refund amount must be positive',
      };
    }

    if (requestedHalalas > remainingHalalas) {
      return {
        ok: false,
        httpStatus: 400,
        code: 'REFUND_EXCEEDS_BALANCE',
        message: `Requested refund (${(requestedHalalas / 100).toFixed(2)} SAR) exceeds remaining refundable balance (${(remainingHalalas / 100).toFixed(2)} SAR)`,
      };
    }

    if (params.mode !== 'gateway' && !params.reference?.trim() && !params.reason.trim()) {
      return {
        ok: false,
        httpStatus: 400,
        code: 'REFERENCE_REQUIRED',
        message: 'Manual refund reference or reason is required',
      };
    }

    const refundId = `rf_${crypto.randomBytes(6).toString('hex')}`;
    const refundSar = roundMoney(requestedHalalas / 100);
    const reason = params.reason.trim() || 'Customer refund';

    if (params.mode === 'gateway') {
      const provider = PaymentService.forProvider(orderDoc.payment.provider);
      const gwRes = await provider.refundPayment(
        orderDoc.payment.transactionId!,
        requestedHalalas,
      );

      if (!gwRes.success) {
        const failedEntry: RefundLedgerEntry = {
          refundId,
          mode: 'gateway',
          provider: orderDoc.payment.provider,
          amount: refundSar,
          amountHalalas: requestedHalalas,
          status: 'failed',
          reason,
          ...(gwRes.errorMessage ? { errorMessage: gwRes.errorMessage } : {}),
          ...(params.actor.id ? { actorId: params.actor.id } : {}),
          ...(params.actor.email ? { actorEmail: params.actor.email } : {}),
          createdAt: new Date(),
        };

        orderDoc.refunds.push(failedEntry);
        orderDoc.payment.refundError = gwRes.errorMessage || 'Gateway refund failed';
        orderDoc.needsReview = true;
        orderDoc.reviewReason = `Refund failed: ${orderDoc.payment.refundError}`;
        await orderDoc.save();

        await EmailService.queueStaffAlert(
          'refund_failed',
          `Refund failed for ${orderDoc.orderNumber}`,
          `Gateway refund of ${refundSar.toFixed(2)} SAR failed for ${orderDoc.orderNumber}: ${orderDoc.payment.refundError}`,
          `refund_failed:${orderDoc.orderNumber}`,
        );

        return {
          ok: false,
          httpStatus: 502,
          code: 'REFUND_FAILED',
          message: orderDoc.payment.refundError,
          order: orderDoc.toObject(),
          refund: failedEntry,
        };
      }

      const nextRefundedHalalas = Math.min(
        totalHalalas,
        Math.max(alreadyRefundedHalalas + requestedHalalas, gwRes.totalRefundedHalalas || 0),
      );
      const creditNote = await ZatcaInvoiceService.buildCreditNoteSnapshot({
        invoiceNumber: orderDoc.invoice?.invoiceNumber || orderDoc.orderNumber,
        refundAmount: refundSar,
        pricing: orderDoc.pricing,
        reason,
        refundId,
      });

      const okEntry: RefundLedgerEntry = {
        refundId,
        mode: 'gateway',
        provider: orderDoc.payment.provider,
        amount: refundSar,
        amountHalalas: requestedHalalas,
        status: 'succeeded',
        ...(gwRes.refundTransactionId ? { gatewayRefundId: gwRes.refundTransactionId } : {}),
        reason,
        creditNoteNumber: creditNote.creditNoteNumber,
        ...(params.actor.id ? { actorId: params.actor.id } : {}),
        ...(params.actor.email ? { actorEmail: params.actor.email } : {}),
        createdAt: new Date(),
      };

      orderDoc.refunds.push(okEntry);
      orderDoc.creditNotes.push(creditNote);
      orderDoc.payment.refundedHalalas = nextRefundedHalalas;
      orderDoc.payment.refundedAmount = roundMoney(nextRefundedHalalas / 100);
      orderDoc.payment.refundError = '';
      orderDoc.payment.status =
        nextRefundedHalalas >= totalHalalas ? 'refunded' : 'partially_refunded';

      if (params.cancelOrder && orderDoc.status !== 'delivered' && orderDoc.status !== 'cancelled') {
        const prevStatus = orderDoc.status;
        orderDoc.status = 'cancelled';
        orderDoc.statusHistory.push({
          from: prevStatus,
          to: 'cancelled',
          actorType: 'staff',
          ...(params.actor.id ? { actorId: params.actor.id } : {}),
          ...(params.actor.email ? { actorEmail: params.actor.email } : {}),
          note: `Cancelled with refund (${creditNote.creditNoteNumber}): ${reason}`,
          createdAt: new Date(),
        });
      }

      await orderDoc.save();

      if (params.restock) {
        await StockReservationService.releaseOrderStock(String(orderDoc._id));
      }

      const plain = orderDoc.toObject();
      await EmailService.queueRefundIssued(plain, okEntry, creditNote);

      return {
        ok: true,
        httpStatus: 200,
        message: 'Refund processed and credit note issued',
        order: plain,
        refund: okEntry,
        creditNote,
      };
    }

    // Manual refund mode (bank_transfer | store_credit | cash_at_store)
    const nextRefundedHalalas = Math.min(totalHalalas, alreadyRefundedHalalas + requestedHalalas);
    const creditNote = await ZatcaInvoiceService.buildCreditNoteSnapshot({
      invoiceNumber: orderDoc.invoice?.invoiceNumber || orderDoc.orderNumber,
      refundAmount: refundSar,
      pricing: orderDoc.pricing,
      reason,
      refundId,
    });

    const manualEntry: RefundLedgerEntry = {
      refundId,
      mode: params.mode,
      amount: refundSar,
      amountHalalas: requestedHalalas,
      status: 'succeeded',
      ...(params.reference?.trim() ? { reference: params.reference.trim() } : {}),
      reason,
      creditNoteNumber: creditNote.creditNoteNumber,
      ...(params.actor.id ? { actorId: params.actor.id } : {}),
      ...(params.actor.email ? { actorEmail: params.actor.email } : {}),
      createdAt: new Date(),
    };

    orderDoc.refunds.push(manualEntry);
    orderDoc.creditNotes.push(creditNote);
    orderDoc.payment.refundedHalalas = nextRefundedHalalas;
    orderDoc.payment.refundedAmount = roundMoney(nextRefundedHalalas / 100);
    orderDoc.payment.refundError = '';
    orderDoc.payment.status =
      nextRefundedHalalas >= totalHalalas ? 'refunded' : 'partially_refunded';

    if (orderDoc.reviewReason?.startsWith('Refund failed')) {
      orderDoc.needsReview = false;
      orderDoc.reviewReason = '';
    }

    if (params.cancelOrder && orderDoc.status !== 'delivered' && orderDoc.status !== 'cancelled') {
      const prevStatus = orderDoc.status;
      orderDoc.status = 'cancelled';
      orderDoc.statusHistory.push({
        from: prevStatus,
        to: 'cancelled',
        actorType: 'staff',
        ...(params.actor.id ? { actorId: params.actor.id } : {}),
        ...(params.actor.email ? { actorEmail: params.actor.email } : {}),
        note: `Cancelled with manual refund (${params.mode}, ${creditNote.creditNoteNumber}): ${reason}`,
        createdAt: new Date(),
      });
    }

    await orderDoc.save();

    if (params.restock) {
      await StockReservationService.releaseOrderStock(String(orderDoc._id));
    }

    const plain = orderDoc.toObject();
    await EmailService.queueRefundIssued(plain, manualEntry, creditNote);

    return {
      ok: true,
      httpStatus: 200,
      message: 'Manual refund recorded and credit note issued',
      order: plain,
      refund: manualEntry,
      creditNote,
    };
  }
}
