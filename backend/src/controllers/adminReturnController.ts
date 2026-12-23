/**
 * @file adminReturnController.ts
 * @description Admin Returns & 5-Year Warranty execution desk. Returns can trigger OTO return pickup
 * and Moyasar/manual refunds; Warranties never touch payment gateways.
 */

import type { Request, Response } from 'express';
import ReturnClaimModel from '../models/returnClaim.model.ts';
import OrderModel from '../models/order.model.ts';
import { RefundService } from '../services/order/refundService.ts';
import { issueStoreCreditCoupon } from './couponController.ts';
import type { ClaimResolution } from '../types/support.ts';

export async function listAdminClaims(req: Request, res: Response): Promise<void> {
  try {
    const filter: Record<string, unknown> = {};
    if (req.query.type === 'return' || req.query.type === 'warranty') {
      filter.type = req.query.type;
    }
    if (
      req.query.status === 'requested' ||
      req.query.status === 'approved' ||
      req.query.status === 'rejected' ||
      req.query.status === 'resolved'
    ) {
      filter.status = req.query.status;
    }
    const claims = await ReturnClaimModel.find(filter).sort({ createdAt: -1 }).lean();
    res.status(200).json({ claims });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to load claims' });
  }
}

export async function resolveAdminClaim(req: Request, res: Response): Promise<void> {
  try {
    const claimNumber = String(req.params.claimNumber || '').trim().toUpperCase();
    const claim = await ReturnClaimModel.findOne({ claimNumber });
    if (!claim) {
      res.status(404).json({ message: 'Claim not found' });
      return;
    }

    const body = (req.body || {}) as {
      action?: 'approve' | 'reject' | 'resolve';
      resolution?: ClaimResolution;
      staffNote?: string;
      refundAmountSar?: number;
      restock?: boolean;
      trackingNumber?: string;
      trackingUrl?: string;
      carrier?: string;
    };

    if (body.staffNote !== undefined) {
      claim.staffNote = String(body.staffNote).trim();
    }

    if (body.action === 'reject') {
      claim.status = 'rejected';
      claim.resolution = 'rejected';
      await claim.save();
      res.status(200).json({ claim });
      return;
    }

    if (body.action === 'approve') {
      claim.status = 'approved';
      if (body.trackingNumber || body.trackingUrl || body.carrier) {
        claim.pickupShipment = {
          provider: 'manual',
          carrier: body.carrier || 'Manual Pickup',
          trackingNumber: body.trackingNumber || '',
          trackingUrl: body.trackingUrl || '',
          bookedAt: new Date(),
        };
      }
      await claim.save();
      res.status(200).json({ claim });
      return;
    }

    const resolution = body.resolution;
    if (!resolution) {
      res.status(400).json({ message: 'resolution is required to resolve a claim' });
      return;
    }

    // Strict invariant: 5-year warranty claims never call Moyasar/payment gateway
    if (claim.type === 'warranty' && resolution === 'refund_gateway') {
      res.status(400).json({
        code: 'WARRANTY_NO_GATEWAY',
        message: 'Warranty claims cannot call the payment gateway. Use repair, replacement, store credit, or bank transfer.',
      });
      return;
    }

    const computedClaimTotal = claim.items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );
    const refundAmount = Number(body.refundAmountSar || computedClaimTotal);

    if (resolution === 'store_credit') {
      const voucher = await issueStoreCreditCoupon({
        amountSar: refundAmount,
        claimNumber: claim.claimNumber,
      });
      claim.refundReference = voucher.code;
    } else if (resolution === 'refund_gateway' || resolution === 'refund_bank_transfer') {
      const order = await OrderModel.findById(claim.order).lean();
      if (order) {
        const result = await RefundService.refundOrderPayment({
          orderId: String(order._id),
          amountSar: refundAmount,
          mode: resolution === 'refund_gateway' ? 'gateway' : 'bank_transfer',
          reason: `Claim ${claim.claimNumber} (${claim.type})`,
          restock: Boolean(body.restock),
          actor: {
            ...(req.user?.userId ? { id: req.user.userId } : {}),
            ...(req.user?.email ? { email: req.user.email } : {}),
            role: req.user?.role || 'employee',
          },
        });
        if (!result.ok) {
          res.status(result.httpStatus).json({ message: result.message, code: result.code });
          return;
        }
        claim.refundReference = result.creditNote?.creditNoteNumber || result.refund?.refundId || '';
      }
    } else if (resolution === 'replacement_shipment') {
      claim.pickupShipment = {
        provider: 'manual',
        carrier: body.carrier || 'Replacement Dispatch',
        trackingNumber: body.trackingNumber || '',
        trackingUrl: body.trackingUrl || '',
        bookedAt: new Date(),
      };
    }

    claim.status = 'resolved';
    claim.resolution = resolution;
    await claim.save();
    res.status(200).json({ claim });
  } catch (err) {
    res.status(500).json({ message: err instanceof Error ? err.message : 'Failed to update claim' });
  }
}
