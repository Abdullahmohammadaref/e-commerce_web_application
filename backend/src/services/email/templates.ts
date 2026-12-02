/**
 * @file templates.ts
 * @description Bilingual (Arabic first, then English) transactional email templates: order confirmed,
 * shipped, ready for pickup, cancelled and account claim link. Plain inline-styled HTML with square
 * edges plus a text fallback; every customer-supplied value is HTML-escaped.
 */

import type { BilingualText } from '../../types/catalog.ts';
import type { EmailMessage } from './EmailService.ts';

export interface EmailOrderLine {
  name: BilingualText;
  quantity: number;
  lineTotal: number;
}

export interface EmailOrderView {
  orderNumber: string;
  customerName: string;
  email: string;
  items: EmailOrderLine[];
  total: number;
  vatAmount: number;
  shippingFee: number;
  fulfillmentType: 'delivery' | 'pickup';
  branchName: BilingualText;
  payOnCollection: boolean;
}

const BRAND = { ar: 'كاريزما الشرق الأوسط', en: 'Karizma Middle East' };

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function money(amount: number, lang: 'ar' | 'en'): string {
  const formatted = amount.toFixed(2);
  return lang === 'ar' ? `${formatted} ر.س` : `SAR ${formatted}`;
}

function button(href: string, label: string): string {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;background:#111111;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:0;font-weight:600;margin:6px 0;">${escapeHtml(label)}</a>`;
}

function section(lang: 'ar' | 'en', inner: string): string {
  const dir = lang === 'ar' ? 'rtl' : 'ltr';
  const align = lang === 'ar' ? 'right' : 'left';
  return `<div dir="${dir}" lang="${lang}" style="text-align:${align};padding:20px 24px;border-bottom:1px solid #e5e5e5;font-family:Tahoma,Arial,sans-serif;font-size:15px;line-height:1.7;color:#111111;">${inner}</div>`;
}

function wrap(sections: string[]): string {
  return `<!doctype html><html><body style="margin:0;padding:0;background:#f4f4f4;"><div style="max-width:620px;margin:0 auto;background:#ffffff;border:1px solid #e5e5e5;border-radius:0;"><div style="padding:16px 24px;background:#111111;color:#ffffff;font-family:Tahoma,Arial,sans-serif;font-weight:700;">${BRAND.ar} · ${BRAND.en}</div>${sections.join('')}</div></body></html>`;
}

function itemsTable(view: EmailOrderView, lang: 'ar' | 'en'): string {
  const rows = view.items
    .map(
      (item) =>
        `<tr><td style="padding:6px 0;border-bottom:1px solid #eeeeee;">${escapeHtml(item.name[lang] || item.name.en)} × ${item.quantity}</td><td style="padding:6px 0;border-bottom:1px solid #eeeeee;white-space:nowrap;">${money(item.lineTotal, lang)}</td></tr>`,
    )
    .join('');
  const labels =
    lang === 'ar'
      ? { shipping: 'التوصيل', vat: 'ضريبة القيمة المضافة (مشمولة)', total: 'الإجمالي' }
      : { shipping: 'Delivery', vat: 'VAT (included)', total: 'Total' };
  return `<table role="presentation" style="width:100%;border-collapse:collapse;margin:12px 0;">${rows}<tr><td style="padding:6px 0;">${labels.shipping}</td><td style="padding:6px 0;">${money(view.shippingFee, lang)}</td></tr><tr><td style="padding:6px 0;">${labels.vat}</td><td style="padding:6px 0;">${money(view.vatAmount, lang)}</td></tr><tr><td style="padding:6px 0;font-weight:700;">${labels.total}</td><td style="padding:6px 0;font-weight:700;">${money(view.total, lang)}</td></tr></table>`;
}

function itemsText(view: EmailOrderView, lang: 'ar' | 'en'): string {
  return view.items.map((i) => `- ${i.name[lang] || i.name.en} x ${i.quantity}: ${money(i.lineTotal, lang)}`).join('\n');
}

export function orderConfirmedEmail(
  view: EmailOrderView,
  links: { trackingUrl: string; invoiceUrl: string; claimUrl: string | null },
): EmailMessage {
  const name = escapeHtml(view.customerName);
  const pickupAr = view.fulfillmentType === 'pickup'
    ? `<p>سنرسل لك رسالة عندما يصبح طلبك جاهزاً للاستلام من فرع ${escapeHtml(view.branchName.ar || view.branchName.en)}.${view.payOnCollection ? ' الدفع عند الاستلام في المتجر.' : ''}</p>`
    : '<p>سنرسل لك رقم الشحنة فور خروج الطلب من المستودع.</p>';
  const pickupEn = view.fulfillmentType === 'pickup'
    ? `<p>We'll email you when your order is ready to collect from our ${escapeHtml(view.branchName.en || view.branchName.ar)} branch.${view.payOnCollection ? ' You pay at the store when you collect.' : ''}</p>`
    : "<p>We'll send you the tracking number as soon as your order leaves the warehouse.</p>";
  const claimAr = links.claimUrl
    ? `<p>أنشأنا لك حساباً بهذا البريد. اختر كلمة مرور لمتابعة طلباتك (الرابط صالح 7 أيام):</p>${button(links.claimUrl, 'تعيين كلمة المرور')}`
    : '';
  const claimEn = links.claimUrl
    ? `<p>We created an account for this email. Choose a password to follow your orders (link valid for 7 days):</p>${button(links.claimUrl, 'Set your password')}`
    : '';

  const html = wrap([
    section(
      'ar',
      `<h2 style="margin:0 0 8px;">شكراً لطلبك، ${name}</h2><p>تم تأكيد طلبك رقم <strong>${view.orderNumber}</strong>.</p>${itemsTable(view, 'ar')}${pickupAr}${button(links.trackingUrl, 'تتبع الطلب')} ${button(links.invoiceUrl, 'الفاتورة الضريبية')}${claimAr}`,
    ),
    section(
      'en',
      `<h2 style="margin:0 0 8px;">Thanks for your order, ${name}</h2><p>Your order <strong>${view.orderNumber}</strong> is confirmed.</p>${itemsTable(view, 'en')}${pickupEn}${button(links.trackingUrl, 'Track your order')} ${button(links.invoiceUrl, 'Tax invoice')}${claimEn}`,
    ),
  ]);

  const text = [
    `تم تأكيد طلبك رقم ${view.orderNumber}`,
    itemsText(view, 'ar'),
    `الإجمالي: ${money(view.total, 'ar')}`,
    `تتبع الطلب: ${links.trackingUrl}`,
    `الفاتورة: ${links.invoiceUrl}`,
    links.claimUrl ? `تعيين كلمة المرور: ${links.claimUrl}` : '',
    '',
    `Your order ${view.orderNumber} is confirmed.`,
    itemsText(view, 'en'),
    `Total: ${money(view.total, 'en')}`,
    `Track: ${links.trackingUrl}`,
    `Invoice: ${links.invoiceUrl}`,
    links.claimUrl ? `Set your password: ${links.claimUrl}` : '',
  ]
    .filter((line) => line !== '')
    .join('\n');

  return {
    to: view.email,
    subject: `تم تأكيد طلبك ${view.orderNumber} | Order ${view.orderNumber} confirmed`,
    html,
    text,
    tag: 'order_confirmed',
  };
}

export function orderShippedEmail(
  view: Pick<EmailOrderView, 'orderNumber' | 'customerName' | 'email'>,
  shipment: { carrier: string; trackingNumber: string; carrierTrackingUrl: string; trackingUrl: string },
): EmailMessage {
  const carrier = escapeHtml(shipment.carrier);
  const number = escapeHtml(shipment.trackingNumber);
  const carrierLinkAr = shipment.carrierTrackingUrl ? button(shipment.carrierTrackingUrl, 'تتبع لدى شركة الشحن') : '';
  const carrierLinkEn = shipment.carrierTrackingUrl ? button(shipment.carrierTrackingUrl, 'Track with the courier') : '';
  const html = wrap([
    section(
      'ar',
      `<h2 style="margin:0 0 8px;">طلبك في الطريق إليك</h2><p>تم شحن الطلب <strong>${view.orderNumber}</strong> مع ${carrier}. رقم الشحنة: <strong dir="ltr">${number}</strong></p>${carrierLinkAr} ${button(shipment.trackingUrl, 'حالة الطلب')}`,
    ),
    section(
      'en',
      `<h2 style="margin:0 0 8px;">Your order is on its way</h2><p>Order <strong>${view.orderNumber}</strong> has shipped with ${carrier}. Tracking number: <strong>${number}</strong></p>${carrierLinkEn} ${button(shipment.trackingUrl, 'Order status')}`,
    ),
  ]);
  return {
    to: view.email,
    subject: `تم شحن طلبك ${view.orderNumber} | Order ${view.orderNumber} shipped`,
    html,
    text: `تم شحن الطلب ${view.orderNumber} مع ${shipment.carrier} - رقم الشحنة ${shipment.trackingNumber}\n${shipment.trackingUrl}\n\nOrder ${view.orderNumber} shipped with ${shipment.carrier} - tracking ${shipment.trackingNumber}\n${shipment.trackingUrl}`,
    tag: 'order_shipped',
  };
}

export function readyForPickupEmail(
  view: Pick<EmailOrderView, 'orderNumber' | 'customerName' | 'email' | 'branchName' | 'payOnCollection' | 'total'>,
  links: { trackingUrl: string },
): EmailMessage {
  const branchAr = escapeHtml(view.branchName.ar || view.branchName.en);
  const branchEn = escapeHtml(view.branchName.en || view.branchName.ar);
  const payAr = view.payOnCollection ? `<p>المبلغ المطلوب عند الاستلام: <strong>${money(view.total, 'ar')}</strong></p>` : '';
  const payEn = view.payOnCollection ? `<p>Amount to pay when you collect: <strong>${money(view.total, 'en')}</strong></p>` : '';
  const html = wrap([
    section(
      'ar',
      `<h2 style="margin:0 0 8px;">طلبك جاهز للاستلام</h2><p>الطلب <strong>${view.orderNumber}</strong> جاهز في فرع ${branchAr}. أحضر رقم الطلب معك.</p>${payAr}${button(links.trackingUrl, 'تفاصيل الطلب')}`,
    ),
    section(
      'en',
      `<h2 style="margin:0 0 8px;">Your order is ready to collect</h2><p>Order <strong>${view.orderNumber}</strong> is ready at our ${branchEn} branch. Bring your order number with you.</p>${payEn}${button(links.trackingUrl, 'Order details')}`,
    ),
  ]);
  return {
    to: view.email,
    subject: `طلبك ${view.orderNumber} جاهز للاستلام | Order ${view.orderNumber} ready to collect`,
    html,
    text: `الطلب ${view.orderNumber} جاهز للاستلام من فرع ${view.branchName.ar}\n${links.trackingUrl}\n\nOrder ${view.orderNumber} is ready to collect at ${view.branchName.en}\n${links.trackingUrl}`,
    tag: 'order_ready_for_pickup',
  };
}

export function orderCancelledEmail(
  view: Pick<EmailOrderView, 'orderNumber' | 'customerName' | 'email'>,
  info: { refunded: boolean; refundAmount: number; trackingUrl: string },
): EmailMessage {
  const refundAr = info.refunded
    ? `<p>تم رد مبلغ ${money(info.refundAmount, 'ar')} إلى وسيلة الدفع نفسها. قد يستغرق ظهوره في حسابك من 5 إلى 14 يوم عمل حسب البنك.</p>`
    : '<p>لم يتم خصم أي مبلغ لهذا الطلب.</p>';
  const refundEn = info.refunded
    ? `<p>${money(info.refundAmount, 'en')} has been refunded to the same payment method. Depending on your bank it can take 5–14 business days to appear.</p>`
    : '<p>No payment was taken for this order.</p>';
  const html = wrap([
    section('ar', `<h2 style="margin:0 0 8px;">تم إلغاء طلبك</h2><p>تم إلغاء الطلب <strong>${view.orderNumber}</strong>.</p>${refundAr}${button(info.trackingUrl, 'تفاصيل الطلب')}`),
    section('en', `<h2 style="margin:0 0 8px;">Your order was cancelled</h2><p>Order <strong>${view.orderNumber}</strong> has been cancelled.</p>${refundEn}${button(info.trackingUrl, 'Order details')}`),
  ]);
  return {
    to: view.email,
    subject: `تم إلغاء الطلب ${view.orderNumber} | Order ${view.orderNumber} cancelled`,
    html,
    text: `تم إلغاء الطلب ${view.orderNumber}\n${info.trackingUrl}\n\nOrder ${view.orderNumber} has been cancelled.\n${info.trackingUrl}`,
    tag: 'order_cancelled',
  };
}

export function accountClaimEmail(recipient: { name: string; email: string }, claimUrl: string): EmailMessage {
  const name = escapeHtml(recipient.name);
  const html = wrap([
    section('ar', `<h2 style="margin:0 0 8px;">مرحباً ${name}</h2><p>اضغط الزر لاختيار كلمة مرور لحسابك. الرابط صالح لمدة 7 أيام ويُستخدم مرة واحدة.</p>${button(claimUrl, 'تعيين كلمة المرور')}<p style="color:#666666;font-size:13px;">إذا لم تطلب ذلك، تجاهل هذه الرسالة.</p>`),
    section('en', `<h2 style="margin:0 0 8px;">Hello ${name}</h2><p>Use the button to choose a password for your account. The link works once and is valid for 7 days.</p>${button(claimUrl, 'Set your password')}<p style="color:#666666;font-size:13px;">If you didn't ask for this, you can ignore this email.</p>`),
  ]);
  return {
    to: recipient.email,
    subject: 'تعيين كلمة المرور لحسابك | Set your account password',
    html,
    text: `تعيين كلمة المرور: ${claimUrl}\n\nSet your password: ${claimUrl}`,
    tag: 'account_claim',
  };
}
