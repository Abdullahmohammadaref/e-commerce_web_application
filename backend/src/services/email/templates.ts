/**
 * @file templates.ts
 * @description Bilingual Arabic & English transactional email templates for order confirmation,
 * shipping dispatch with clickable tracking URL, store pickup readiness, delivery failure, refunds, and cancellations.
 */

import type { CreditNoteSnapshot, IOrder, RefundLedgerEntry } from '../../types/order.ts';
import type { EmailSendPayload } from './MockEmailAdapter.ts';

export interface EmailSupportFooter {
  phone?: string;
  whatsapp?: string;
  email?: string;
}

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getAppBaseUrl(): string {
  return (process.env.PUBLIC_APP_URL || 'http://localhost:5173').replace(/\/+$/, '');
}

function buildSupportFooterHtml(support?: EmailSupportFooter): { html: string; text: string } {
  if (!support) return { html: '', text: '' };
  const partsHtml: string[] = [];
  const partsText: string[] = [];
  if (support.phone?.trim()) {
    partsHtml.push(`<span>Phone: ${escapeHtml(support.phone.trim())}</span>`);
    partsText.push(`Phone: ${support.phone.trim()}`);
  }
  if (support.whatsapp?.trim()) {
    partsHtml.push(`<span>WhatsApp: ${escapeHtml(support.whatsapp.trim())}</span>`);
    partsText.push(`WhatsApp: ${support.whatsapp.trim()}`);
  }
  if (support.email?.trim()) {
    partsHtml.push(`<span>Email: ${escapeHtml(support.email.trim())}</span>`);
    partsText.push(`Email: ${support.email.trim()}`);
  }
  if (partsHtml.length === 0) return { html: '', text: '' };
  return {
    html: `<p style="margin-top:18px;font-size:12px;color:#666;">Customer Care: ${partsHtml.join(' | ')}</p>`,
    text: `\nCustomer Care: ${partsText.join(' | ')}`,
  };
}

function wrapHtml(titleAr: string, titleEn: string, bodyHtml: string, support?: EmailSupportFooter): string {
  const footer = buildSupportFooterHtml(support);
  return `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;border:1px solid #e5e0dc;padding:24px;background:#ffffff;color:#121110;">
      <div style="border-bottom:2px solid #c5a880;padding-bottom:12px;margin-bottom:18px;">
        <h2 style="margin:0;font-size:18px;direction:rtl;text-align:right;">${escapeHtml(titleAr)}</h2>
        <h3 style="margin:4px 0 0;font-size:14px;color:#5c554e;">${escapeHtml(titleEn)}</h3>
      </div>
      ${bodyHtml}
      ${footer.html}
      <p style="margin-top:20px;border-top:1px solid #e5e0dc;padding-top:12px;font-size:11px;color:#8c827a;">
        Karizma Middle East — Lighting & Electrical Store
      </p>
    </div>
  `.trim();
}

export function orderConfirmationEmail(
  order: IOrder,
  options: { claimUrl?: string; trackingLink?: string; support?: EmailSupportFooter } = {},
): EmailSendPayload {
  const trackUrl =
    options.trackingLink ||
    `${getAppBaseUrl()}/track?order=${encodeURIComponent(order.orderNumber)}`;

  const itemsListHtml = order.items
    .map(
      (i) =>
        `<li>${escapeHtml(i.name.ar)} / ${escapeHtml(i.name.en)} — ${i.quantity}x (${i.lineSubtotal.toFixed(2)} SAR)</li>`,
    )
    .join('');
  const itemsListText = order.items
    .map((i) => `- ${i.name.en} (${i.name.ar}) x${i.quantity}: ${i.lineSubtotal.toFixed(2)} SAR`)
    .join('\n');

  const fulfillmentHtml =
    order.fulfillmentType === 'pickup' && order.pickupBranch
      ? `<p><strong>Store Pickup / الاستلام من الفرع:</strong> ${escapeHtml(order.pickupBranch.name.ar)} / ${escapeHtml(order.pickupBranch.name.en)} (${escapeHtml(order.pickupBranch.street || '')}, ${escapeHtml(order.pickupBranch.city.en || '')}, ${escapeHtml(order.pickupBranch.shortCode || '')})</p>`
      : `<p><strong>Delivery Address / عنوان التوصيل:</strong> ${escapeHtml(order.deliveryAddress?.city || '')}, ${escapeHtml(order.deliveryAddress?.district || '')}, ${escapeHtml(order.deliveryAddress?.street || '')}${order.deliveryAddress?.shortCode ? ` (${escapeHtml(order.deliveryAddress.shortCode)})` : ''}</p>`;

  const claimHtml = options.claimUrl
    ? `<p style="margin-top:14px;padding:12px;border:1px solid #c5a880;background:#fcfbf9;"><strong>Set Password / إعداد كلمة مرور لحسابك:</strong><br /><a href="${escapeHtml(options.claimUrl)}">${escapeHtml(options.claimUrl)}</a></p>`
    : '';
  const claimText = options.claimUrl ? `\nSet Account Password: ${options.claimUrl}` : '';

  const invoiceNote = order.invoice?.invoiceNumber
    ? `<p><strong>Invoice / الفاتورة:</strong> ${escapeHtml(order.invoice.invoiceNumber)}</p>`
    : '';

  const bodyHtml = `
    <p dir="rtl" style="text-align:right;">شكراً لطلبك من كاريزما! رقم الطلب: <strong>${escapeHtml(order.orderNumber)}</strong></p>
    <p>Thank you for your order at Karizma! Order Number: <strong>${escapeHtml(order.orderNumber)}</strong></p>
    ${invoiceNote}
    ${fulfillmentHtml}
    <ul>${itemsListHtml}</ul>
    <p><strong>Total (VAT Incl.) / الإجمالي شامل الضريبة:</strong> ${order.pricing.total.toFixed(2)} SAR</p>
    <p><a href="${escapeHtml(trackUrl)}" style="display:inline-block;padding:10px 16px;background:#121110;color:#ffffff;text-decoration:none;">Track Order / تتبع الطلب</a></p>
    ${claimHtml}
  `;

  const footer = buildSupportFooterHtml(options.support);
  const text = `Karizma Order Confirmation - ${order.orderNumber}\nTotal: ${order.pricing.total.toFixed(2)} SAR\nItems:\n${itemsListText}\nTrack: ${trackUrl}${claimText}${footer.text}`;

  return {
    to: order.customer.email,
    subject: `تأكيد الطلب ${order.orderNumber} | Order Confirmed ${order.orderNumber}`,
    html: wrapHtml('تم تأكيد طلبك بنجاح', `Order Confirmed — ${order.orderNumber}`, bodyHtml, options.support),
    text,
  };
}

export function orderReadyForPickupEmail(
  order: IOrder,
  options: { support?: EmailSupportFooter } = {},
): EmailSendPayload {
  const branch = order.pickupBranch;
  const addressParts = [branch?.street, branch?.district, branch?.city?.en, branch?.shortCode]
    .filter(Boolean)
    .join(', ');
  const bodyHtml = `
    <p dir="rtl" style="text-align:right;">طلبك <strong>${escapeHtml(order.orderNumber)}</strong> جاهز للاستلام من الفرع.</p>
    <p>Your order <strong>${escapeHtml(order.orderNumber)}</strong> is ready for store pickup.</p>
    <p><strong>Branch / الفرع:</strong> ${escapeHtml(branch?.name?.ar || '')} / ${escapeHtml(branch?.name?.en || '')}</p>
    ${addressParts ? `<p><strong>Address / العنوان:</strong> ${escapeHtml(addressParts)}</p>` : ''}
    ${branch?.workingNotes?.en || branch?.workingNotes?.ar ? `<p><strong>Hours / أوقات العمل:</strong> ${escapeHtml(branch?.workingNotes?.ar || '')} | ${escapeHtml(branch?.workingNotes?.en || '')}</p>` : ''}
  `;
  const footer = buildSupportFooterHtml(options.support);
  return {
    to: order.customer.email,
    subject: `طلبك جاهز للاستلام ${order.orderNumber} | Ready for Pickup ${order.orderNumber}`,
    html: wrapHtml('طلبك جاهز للاستلام', `Ready for Pickup — ${order.orderNumber}`, bodyHtml, options.support),
    text: `Order ${order.orderNumber} is ready for pickup at ${branch?.name?.en || ''} (${addressParts}).${footer.text}`,
  };
}

export function orderShippedEmail(
  order: IOrder,
  options: { support?: EmailSupportFooter } = {},
): EmailSendPayload {
  const trackingUrl = order.shipping?.trackingUrl || '';
  const trackingNumber = order.shipping?.trackingNumber || '';
  const carrier = order.shipping?.carrier || '';
  const trackingButton = trackingUrl
    ? `<p><a href="${escapeHtml(trackingUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:10px 16px;background:#121110;color:#ffffff;text-decoration:none;">Track Shipment (${escapeHtml(carrier || 'Carrier')}) / تتبع الشحنة</a></p><p style="font-size:12px;color:#5c554e;">${escapeHtml(trackingUrl)}</p>`
    : '';
  const bodyHtml = `
    <p dir="rtl" style="text-align:right;">تم شحن طلبك <strong>${escapeHtml(order.orderNumber)}</strong> عبر شركة الشحن ${escapeHtml(carrier)}.</p>
    <p>Your order <strong>${escapeHtml(order.orderNumber)}</strong> has been shipped${carrier ? ` via ${escapeHtml(carrier)}` : ''}.</p>
    ${trackingNumber ? `<p><strong>Tracking Number / رقم التتبع:</strong> ${escapeHtml(trackingNumber)}</p>` : ''}
    ${trackingButton}
  `;
  const footer = buildSupportFooterHtml(options.support);
  return {
    to: order.customer.email,
    subject: `تم شحن طلبك ${order.orderNumber} | Order Shipped ${order.orderNumber}`,
    html: wrapHtml('تم شحن طلبك', `Order Shipped — ${order.orderNumber}`, bodyHtml, options.support),
    text: `Order ${order.orderNumber} shipped via ${carrier}. Tracking #: ${trackingNumber}${trackingUrl ? `\nTrack: ${trackingUrl}` : ''}${footer.text}`,
  };
}

export function deliveryFailedEmail(
  order: IOrder,
  reason = '',
  options: { support?: EmailSupportFooter } = {},
): EmailSendPayload {
  const bodyHtml = `
    <p dir="rtl" style="text-align:right;">تعذر تسليم شحنة طلبك <strong>${escapeHtml(order.orderNumber)}</strong>. سيتواصل معك فريق المتجر لإعادة التوصيل أو المعالجة.</p>
    <p>A delivery attempt for order <strong>${escapeHtml(order.orderNumber)}</strong> was unsuccessful. Our store team will assist with reshipping or resolution.</p>
    ${reason ? `<p><strong>Details / التفاصيل:</strong> ${escapeHtml(reason)}</p>` : ''}
  `;
  const footer = buildSupportFooterHtml(options.support);
  return {
    to: order.customer.email,
    subject: `تنبيه بخصوص توصيل الطلب ${order.orderNumber} | Delivery Update ${order.orderNumber}`,
    html: wrapHtml('تحديث حالة التوصيل', `Delivery Update — ${order.orderNumber}`, bodyHtml, options.support),
    text: `Delivery attempt failed for order ${order.orderNumber}.${reason ? ` Reason: ${reason}` : ''}${footer.text}`,
  };
}

export function refundIssuedEmail(
  order: IOrder,
  refund: RefundLedgerEntry,
  creditNote?: CreditNoteSnapshot,
  options: { support?: EmailSupportFooter } = {},
): EmailSendPayload {
  const cnHtml = creditNote
    ? `<p><strong>Credit Note / إشعار دائن:</strong> ${escapeHtml(creditNote.creditNoteNumber)}</p>`
    : '';
  const bodyHtml = `
    <p dir="rtl" style="text-align:right;">تم إصدار استرداد مالي لطلبك <strong>${escapeHtml(order.orderNumber)}</strong> بمبلغ <strong>${refund.amount.toFixed(2)} ر.س</strong>.</p>
    <p>A refund of <strong>${refund.amount.toFixed(2)} SAR</strong> has been issued for order <strong>${escapeHtml(order.orderNumber)}</strong>.</p>
    <p><strong>Method / الطريقة:</strong> ${escapeHtml(refund.mode)} | <strong>Reason / السبب:</strong> ${escapeHtml(refund.reason)}</p>
    ${cnHtml}
  `;
  const footer = buildSupportFooterHtml(options.support);
  return {
    to: order.customer.email,
    subject: `إشعار استرداد للطلب ${order.orderNumber} | Refund Issued ${order.orderNumber}`,
    html: wrapHtml('تم تنفيذ عملية الاسترداد', `Refund Issued — ${order.orderNumber}`, bodyHtml, options.support),
    text: `Refund of ${refund.amount.toFixed(2)} SAR issued for order ${order.orderNumber} (${refund.mode}).${creditNote ? ` Credit Note: ${creditNote.creditNoteNumber}.` : ''}${footer.text}`,
  };
}

export function orderCancelledEmail(
  order: IOrder,
  reason = '',
  options: { support?: EmailSupportFooter } = {},
): EmailSendPayload {
  const bodyHtml = `
    <p dir="rtl" style="text-align:right;">تم إلغاء طلبك <strong>${escapeHtml(order.orderNumber)}</strong>.</p>
    <p>Your order <strong>${escapeHtml(order.orderNumber)}</strong> has been cancelled.</p>
    ${reason ? `<p><strong>Reason / السبب:</strong> ${escapeHtml(reason)}</p>` : ''}
  `;
  const footer = buildSupportFooterHtml(options.support);
  return {
    to: order.customer.email,
    subject: `إلغاء الطلب ${order.orderNumber} | Order Cancelled ${order.orderNumber}`,
    html: wrapHtml('تم إلغاء الطلب', `Order Cancelled — ${order.orderNumber}`, bodyHtml, options.support),
    text: `Order ${order.orderNumber} was cancelled.${reason ? ` Reason: ${reason}` : ''}${footer.text}`,
  };
}

export function claimSubmittedEmail(
  claim: {
    claimNumber: string;
    type: 'return' | 'warranty';
    orderNumber: string;
    items: Array<{ nameAr: string; nameEn: string; quantity: number; reason: string }>;
  },
  customerEmail: string,
  support?: EmailSupportFooter,
): EmailSendPayload {
  const isReturn = claim.type === 'return';
  const titleAr = isReturn ? `تم استلام طلب الاسترجاع ${claim.claimNumber}` : `تم استلام طلب الضمان ${claim.claimNumber}`;
  const titleEn = isReturn ? `Return Request Received — ${claim.claimNumber}` : `Warranty Claim Received — ${claim.claimNumber}`;
  const itemsHtml = claim.items
    .map(
      (i) =>
        `<li>${escapeHtml(i.nameAr || i.nameEn)} / ${escapeHtml(i.nameEn || i.nameAr)} — ${i.quantity}x (${escapeHtml(i.reason)})</li>`,
    )
    .join('');
  const bodyHtml = `
    <p dir="rtl" style="text-align:right;">تم تسجيل طلبك للطلب رقم <strong>${escapeHtml(claim.orderNumber)}</strong>. سيقوم فريقنا بمراجعته والتواصل معك قريباً.</p>
    <p>We received your ${isReturn ? 'return' : '5-year warranty'} request for order <strong>${escapeHtml(claim.orderNumber)}</strong>. Our team will review it and follow up shortly.</p>
    <ul>${itemsHtml}</ul>
  `;
  const text = `${titleEn} (Order ${claim.orderNumber}): ${claim.items.map((i) => `${i.nameEn} x${i.quantity}`).join(', ')}`;
  return {
    to: customerEmail,
    subject: `${titleAr} | ${titleEn}`,
    html: wrapHtml(titleAr, titleEn, bodyHtml, support),
    text,
  };
}
