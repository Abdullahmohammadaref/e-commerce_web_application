/**
 * @file OtoCarrierAdapter.ts
 * @description OTO Shipping & Logistics REST v2 adapter handling cached OAuth refresh-token
 * exchange, 401 token replay, timeout-safe idempotent createOrder + createShipment + print AWB
 * workflow, warehouse pickupLocationCode forwarding, and live orderStatus polling.
 */

import type { IOrder } from '../../types/order.ts';
import { EmailService } from '../email/EmailService.ts';
import type {
  CarrierConfigCheck,
  CarrierProvider,
  CarrierStatusResult,
  CreateShipmentOptions,
  CreateShipmentResult,
} from './CarrierProvider.ts';
import { mapOtoStatusToOrderStatus } from './otoStatusMap.ts';

const PROACTIVE_REFRESH_BUFFER_MS = 5 * 60 * 1000;
const REQUEST_TIMEOUT_MS = 15_000;

interface OtoRefreshTokenResponse {
  access_token?: string;
  expires_in?: number;
  token_type?: string;
  message?: string;
}

interface OtoCreateOrderResponse {
  success?: boolean;
  otoId?: string | number;
  trackingURL?: string;
  trackingUrl?: string;
  message?: string;
}

interface OtoCreateShipmentResponse {
  success?: boolean;
  message?: string;
  otoId?: string | number;
  shipmentId?: string | number;
  awbLink?: string;
  printAWBURL?: string;
  trackingNumber?: string;
  trackingURL?: string;
  trackingUrl?: string;
  deliveryCompany?: string;
}

interface OtoPrintResponse {
  success?: boolean;
  printAWBURL?: string;
  awbLink?: string;
  trackingNumber?: string;
  dcTrackingNumber?: string;
  deliveryCompany?: string;
  message?: string;
}

interface OtoOrderDetailsInner {
  orderId?: string;
  otoId?: string | number;
  status?: string;
  orderStatus?: string;
  dcStatus?: string;
  trackingNumber?: string;
  dcTrackingNumber?: string;
  trackingURL?: string;
  trackingUrl?: string;
  deliveryCompany?: string;
  awbLink?: string;
  printAWBURL?: string;
  shipment?: {
    deliveryCompany?: string;
    trackingNumber?: string;
    trackingURL?: string;
    trackingUrl?: string;
    awbLink?: string;
    printAWBURL?: string;
  };
}

interface OtoOrderDetailsResponse extends OtoOrderDetailsInner {
  success?: boolean;
  order?: OtoOrderDetailsInner;
}

interface OtoOrderStatusResponse {
  success?: boolean;
  orderId?: string;
  orderStatus?: string;
  status?: string;
  dcStatus?: string;
  carrier?: string;
  deliveryCompany?: string;
  trackingNumber?: string;
  trackingURL?: string;
  trackingUrl?: string;
  printAWBURL?: string;
  history?: Array<{ status?: string; timestamp?: string }>;
  message?: string;
}

interface TokenCacheState {
  accessToken: string | null;
  expiresAtMs: number;
  inFlightPromise: Promise<string> | null;
}

function getOtoBaseUrl(): string {
  return (process.env.OTO_BASE_URL || 'https://api.tryoto.com').trim().replace(/\/+$/, '');
}

function formatOtoOrderDate(dateInput?: Date | string): string {
  const d = dateInput ? new Date(dateInput) : new Date();
  const safe = Number.isNaN(d.getTime()) ? new Date() : d;
  const yyyy = safe.getUTCFullYear();
  const mm = String(safe.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(safe.getUTCDate()).padStart(2, '0');
  const hh = String(safe.getUTCHours()).padStart(2, '0');
  const mi = String(safe.getUTCMinutes()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}`;
}

function asNonEmptyString(val: unknown): string {
  if (typeof val === 'string') return val.trim();
  if (typeof val === 'number' && Number.isFinite(val)) return String(val);
  return '';
}

function isRetryableTimeoutOrServerError(err: unknown, statusCode?: number): boolean {
  if (statusCode !== undefined && statusCode >= 500) return true;
  if (!(err instanceof Error)) return false;
  if (err.name === 'AbortError' || err.name === 'TimeoutError') return true;
  return /timeout|timed out|network|fetch failed|ECONNRESET|ETIMEDOUT/i.test(err.message);
}

class OtoApiHttpError extends Error {
  readonly statusCode: number;
  readonly body: unknown;

  constructor(message: string, statusCode: number, body: unknown = null) {
    super(message);
    this.statusCode = statusCode;
    this.body = body;
  }
}

export class OtoCarrierAdapter implements CarrierProvider {
  readonly id = 'oto' as const;

  private static tokenState: TokenCacheState = {
    accessToken: null,
    expiresAtMs: 0,
    inFlightPromise: null,
  };

  static clearTokenCache(): void {
    this.tokenState = {
      accessToken: null,
      expiresAtMs: 0,
      inFlightPromise: null,
    };
  }

  static hasRefreshToken(): boolean {
    return Boolean(process.env.OTO_REFRESH_TOKEN?.trim());
  }

  static async getAccessToken(forceRefresh = false): Promise<string> {
    const now = Date.now();
    if (
      !forceRefresh &&
      this.tokenState.accessToken &&
      this.tokenState.expiresAtMs - PROACTIVE_REFRESH_BUFFER_MS > now
    ) {
      return this.tokenState.accessToken;
    }

    if (this.tokenState.inFlightPromise) {
      return this.tokenState.inFlightPromise;
    }

    const refreshToken = process.env.OTO_REFRESH_TOKEN?.trim();
    if (!refreshToken) {
      throw new Error('OTO_REFRESH_TOKEN is not configured');
    }

    const promise = (async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      try {
        const res = await fetch(`${getOtoBaseUrl()}/rest/v2/refreshToken`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({ refresh_token: refreshToken }),
          signal: controller.signal,
        });

        const data = (await res.json().catch(() => ({}))) as OtoRefreshTokenResponse;
        if (!res.ok || !data.access_token) {
          const msg = data.message || `OTO token refresh failed (HTTP ${res.status})`;
          await EmailService.queueStaffAlert(
            'carrier_sync_error',
            'OTO token refresh failed',
            msg,
            'oto_auth_failed',
          );
          throw new OtoApiHttpError(msg, res.status, data);
        }

        const expiresInSec = Math.max(60, Number(data.expires_in) || 3600);
        this.tokenState.accessToken = data.access_token;
        this.tokenState.expiresAtMs = Date.now() + expiresInSec * 1000;
        return data.access_token;
      } finally {
        clearTimeout(timer);
        this.tokenState.inFlightPromise = null;
      }
    })();

    this.tokenState.inFlightPromise = promise;
    return promise;
  }

  static async authenticatedJson<T>(
    endpointPath: string,
    init: { method?: 'GET' | 'POST'; body?: string } = {},
    allow401Replay = true,
  ): Promise<T> {
    const token = await this.getAccessToken(false);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const res = await fetch(`${getOtoBaseUrl()}${endpointPath}`, {
        method: init.method || 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
          ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        },
        ...(init.body ? { body: init.body } : {}),
        signal: controller.signal,
      });

      if (res.status === 401 && allow401Replay) {
        clearTimeout(timer);
        this.tokenState.accessToken = null;
        this.tokenState.expiresAtMs = 0;
        await this.getAccessToken(true);
        return this.authenticatedJson<T>(endpointPath, init, false);
      }

      const rawText = await res.text();
      let parsed: unknown = {};
      if (rawText) {
        try {
          parsed = JSON.parse(rawText);
        } catch {
          parsed = { rawText };
        }
      }

      if (!res.ok) {
        const bodyObj = parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
        const msg =
          (typeof bodyObj?.errorMsg === 'string' && bodyObj.errorMsg.trim()) ||
          (typeof bodyObj?.otoErrorMessage === 'string' && bodyObj.otoErrorMessage.trim()) ||
          (typeof bodyObj?.message === 'string' && bodyObj.message.trim()) ||
          (typeof bodyObj?.error === 'string' && bodyObj.error.trim()) ||
          `OTO API request failed (HTTP ${res.status})`;
        const codePrefix =
          typeof bodyObj?.otoErrorCode === 'string' && bodyObj.otoErrorCode.trim()
            ? `[${bodyObj.otoErrorCode.trim()}] `
            : '';
        throw new OtoApiHttpError(`${codePrefix}${msg}`, res.status, parsed);
      }

      return parsed as T;
    } finally {
      clearTimeout(timer);
    }
  }

  configCheck(): CarrierConfigCheck {
    const missing: string[] = [];
    if (!process.env.OTO_REFRESH_TOKEN?.trim()) {
      missing.push('OTO_REFRESH_TOKEN');
    }
    return { ok: missing.length === 0, missing };
  }

  private async fetchOrderDetailsSafe(orderNumber: string): Promise<OtoOrderDetailsInner | null> {
    try {
      const res = await OtoCarrierAdapter.authenticatedJson<OtoOrderDetailsResponse>(
        `/rest/v2/orderDetails?orderId=${encodeURIComponent(orderNumber)}`,
        { method: 'GET' },
      );
      if (!res || res.success === false) return null;
      return res.order ?? res;
    } catch {
      return null;
    }
  }

  private async resolveDefaultDeliveryOptionId(
    originCity: string,
    destinationCity: string,
  ): Promise<string | number | undefined> {
    if (!originCity.trim() || !destinationCity.trim()) return undefined;
    try {
      const feeRes = await OtoCarrierAdapter.authenticatedJson<{
        success?: boolean;
        deliveryCompany?: Array<{ deliveryOptionId?: string | number }>;
      }>('/rest/v2/checkOTODeliveryFee', {
        method: 'POST',
        body: JSON.stringify({
          originCity: originCity.trim(),
          destinationCity: destinationCity.trim(),
          weight: 1,
          cod: 0,
        }),
      });
      return feeRes.deliveryCompany?.[0]?.deliveryOptionId;
    } catch {
      return undefined;
    }
  }

  async createShipment(
    order: IOrder,
    options?: CreateShipmentOptions,
  ): Promise<CreateShipmentResult> {
    const check = this.configCheck();
    if (!check.ok) {
      throw new Error(`OTO carrier missing configuration: ${check.missing.join(', ')}`);
    }

    const pickupLocationCode =
      options?.pickupLocationCode ||
      order.shipping?.pickupLocationCode ||
      order.items[0]?.allocations?.[0]?.otoPickupLocationCode ||
      order.items[0]?.allocations?.[0]?.warehouseCode ||
      process.env.OTO_DEFAULT_PICKUP_LOCATION_CODE?.trim() ||
      '';

    let otoOrderId = asNonEmptyString(order.shipping?.providerOrderId);
    let trackingUrl = asNonEmptyString(order.shipping?.trackingUrl);
    let trackingNumber = asNonEmptyString(order.shipping?.trackingNumber);
    let labelUrl = asNonEmptyString(order.shipping?.labelUrl);
    let carrier = asNonEmptyString(options?.carrier || order.shipping?.carrier);
    let providerShipmentId = asNonEmptyString(order.shipping?.providerShipmentId);

    // Step 1: Create OTO Order (unless already persisted), guarding against duplicate on timeout
    if (!otoOrderId) {
      const addrLine =
        [
          order.deliveryAddress?.street,
          order.deliveryAddress?.district,
          order.deliveryAddress?.buildingNumber,
        ]
          .filter(Boolean)
          .join(', ') ||
        order.deliveryAddress?.city ||
        'KSA';

      const orderPayload: Record<string, unknown> = {
        orderId: order.orderNumber,
        orderDate: formatOtoOrderDate(order.createdAt),
        payment_method: order.payment.status === 'paid' ? 'paid' : 'cod',
        amount: order.pricing.total,
        amount_due: order.payment.status === 'paid' ? 0 : order.pricing.total,
        currency: order.pricing.currency || 'SAR',
        packageCount: Math.max(
          1,
          order.items.reduce((sum, item) => sum + item.quantity, 0),
        ),
        packageWeight: 1,
        boxWidth: 15,
        boxLength: 15,
        boxHeight: 15,
        ...(pickupLocationCode ? { pickupLocationCode } : {}),
        customer: {
          name: order.customer.name,
          email: order.customer.email,
          mobile: order.customer.phone,
          address: addrLine,
          district: order.deliveryAddress?.district || order.deliveryAddress?.city || 'Riyadh',
          city: order.deliveryAddress?.city || 'Riyadh',
          country: 'SA',
          ...(order.deliveryAddress?.postCode ? { postcode: order.deliveryAddress.postCode } : {}),
          ...(order.deliveryAddress?.location
            ? {
                lat: Number(order.deliveryAddress.location.lat),
                lon: Number(order.deliveryAddress.location.lng),
              }
            : {}),
        },
        items: order.items.map((item) => ({
          name: item.name.en || item.name.ar,
          price: item.unitPrice,
          rowTotal: item.lineSubtotal,
          taxAmount: 0,
          quantity: item.quantity,
          sku: item.variantSku,
          ...(item.image && /^https?:\/\//i.test(item.image) ? { image: item.image } : {}),
        })),
      };

      try {
        const created = await OtoCarrierAdapter.authenticatedJson<OtoCreateOrderResponse>(
          '/rest/v2/createOrder',
          {
            method: 'POST',
            body: JSON.stringify(orderPayload),
          },
        );
        if (created.success === false) {
          throw new Error(created.message || 'OTO createOrder rejected the order');
        }
        otoOrderId = asNonEmptyString(created.otoId) || order.orderNumber;
        trackingUrl = trackingUrl || asNonEmptyString(created.trackingURL || created.trackingUrl);
      } catch (err) {
        const statusCode = err instanceof OtoApiHttpError ? err.statusCode : undefined;
        if (!isRetryableTimeoutOrServerError(err, statusCode)) {
          throw err;
        }
        // Mandatory timeout guard: query orderDetails before creating anything duplicate
        const existing = await this.fetchOrderDetailsSafe(order.orderNumber);
        if (!existing || (!existing.otoId && !existing.orderId)) {
          throw err;
        }
        otoOrderId = asNonEmptyString(existing.otoId) || asNonEmptyString(existing.orderId) || order.orderNumber;
        trackingNumber =
          trackingNumber ||
          asNonEmptyString(existing.shipment?.trackingNumber) ||
          asNonEmptyString(existing.trackingNumber);
        trackingUrl =
          trackingUrl ||
          asNonEmptyString(existing.shipment?.trackingURL || existing.shipment?.trackingUrl) ||
          asNonEmptyString(existing.trackingURL || existing.trackingUrl);
        labelUrl =
          labelUrl ||
          asNonEmptyString(existing.shipment?.printAWBURL || existing.shipment?.awbLink) ||
          asNonEmptyString(existing.printAWBURL || existing.awbLink);
        carrier =
          carrier ||
          asNonEmptyString(existing.shipment?.deliveryCompany || existing.deliveryCompany);
      }
    }

    // Step 2: Create Shipment if trackingNumber wasn't already returned by an idempotent recovery
    if (!trackingNumber) {
      let deliveryOptionId =
        options?.deliveryOptionId ??
        (process.env.OTO_DEFAULT_DELIVERY_OPTION_ID?.trim()
          ? Number(process.env.OTO_DEFAULT_DELIVERY_OPTION_ID.trim()) ||
            process.env.OTO_DEFAULT_DELIVERY_OPTION_ID.trim()
          : undefined);

      if (deliveryOptionId === undefined) {
        deliveryOptionId = await this.resolveDefaultDeliveryOptionId(
          order.deliveryAddress?.city || 'Riyadh',
          order.deliveryAddress?.city || '',
        );
      }

      const shipPayload: Record<string, unknown> = {
        orderId: order.orderNumber,
        packageWeight: 1,
        boxWidth: 15,
        boxLength: 15,
        boxHeight: 15,
        ...(deliveryOptionId !== undefined ? { deliveryOptionId } : {}),
      };

      try {
        const shipped = await OtoCarrierAdapter.authenticatedJson<OtoCreateShipmentResponse>(
          '/rest/v2/createShipment',
          {
            method: 'POST',
            body: JSON.stringify(shipPayload),
          },
        );
        if (shipped.success === false) {
          throw new Error(shipped.message || 'OTO createShipment failed');
        }
        otoOrderId = asNonEmptyString(shipped.otoId) || otoOrderId;
        providerShipmentId = asNonEmptyString(shipped.shipmentId) || providerShipmentId;
        trackingNumber = asNonEmptyString(shipped.trackingNumber) || trackingNumber;
        trackingUrl =
          asNonEmptyString(shipped.trackingURL || shipped.trackingUrl) || trackingUrl;
        labelUrl = asNonEmptyString(shipped.printAWBURL || shipped.awbLink) || labelUrl;
        carrier = asNonEmptyString(shipped.deliveryCompany) || carrier;
      } catch (err) {
        const statusCode = err instanceof OtoApiHttpError ? err.statusCode : undefined;
        if (!isRetryableTimeoutOrServerError(err, statusCode)) {
          throw err;
        }
        const existing = await this.fetchOrderDetailsSafe(order.orderNumber);
        const recoveredTrack =
          asNonEmptyString(existing?.shipment?.trackingNumber) ||
          asNonEmptyString(existing?.trackingNumber);
        if (!existing || !recoveredTrack) {
          throw err;
        }
        trackingNumber = recoveredTrack;
        trackingUrl =
          trackingUrl ||
          asNonEmptyString(existing.shipment?.trackingURL || existing.shipment?.trackingUrl) ||
          asNonEmptyString(existing.trackingURL || existing.trackingUrl);
        labelUrl =
          labelUrl ||
          asNonEmptyString(existing.shipment?.printAWBURL || existing.shipment?.awbLink) ||
          asNonEmptyString(existing.printAWBURL || existing.awbLink);
        carrier =
          carrier ||
          asNonEmptyString(existing.shipment?.deliveryCompany || existing.deliveryCompany);
      }
    }

    // Step 3: Fetch AWB print URL & missing tracking fields via GET /rest/v2/print/{orderId}
    if (!labelUrl || !trackingNumber || !carrier) {
      try {
        const printed = await OtoCarrierAdapter.authenticatedJson<OtoPrintResponse>(
          `/rest/v2/print/${encodeURIComponent(order.orderNumber)}`,
          { method: 'GET' },
        );
        labelUrl = asNonEmptyString(printed.printAWBURL || printed.awbLink) || labelUrl;
        trackingNumber =
          trackingNumber ||
          asNonEmptyString(printed.trackingNumber) ||
          asNonEmptyString(printed.dcTrackingNumber);
        carrier = carrier || asNonEmptyString(printed.deliveryCompany);
      } catch {
        // Non-fatal if AWB link isn't immediately ready; sync scheduler/webhook will enrich
      }
    }

    // Fetch orderDetails once more if opaque trackingURL wasn't on createOrder/createShipment
    if (!trackingUrl) {
      const details = await this.fetchOrderDetailsSafe(order.orderNumber);
      if (details) {
        trackingUrl =
          asNonEmptyString(details.shipment?.trackingURL || details.shipment?.trackingUrl) ||
          asNonEmptyString(details.trackingURL || details.trackingUrl);
        trackingNumber =
          trackingNumber ||
          asNonEmptyString(details.shipment?.trackingNumber || details.trackingNumber);
        carrier = carrier || asNonEmptyString(details.shipment?.deliveryCompany || details.deliveryCompany);
      }
    }

    return {
      provider: 'oto',
      carrier: carrier || 'OTO Logistics',
      ...(otoOrderId ? { providerOrderId: otoOrderId } : {}),
      ...(providerShipmentId ? { providerShipmentId } : {}),
      trackingNumber: trackingNumber || otoOrderId || order.orderNumber,
      trackingUrl,
      ...(labelUrl ? { labelUrl } : {}),
      ...(pickupLocationCode ? { pickupLocationCode } : {}),
    };
  }

  getTrackingUrl(order: IOrder): string | null {
    return order.shipping?.trackingUrl || null;
  }

  async getStatus(order: IOrder): Promise<CarrierStatusResult | null> {
    if (!this.configCheck().ok) {
      return null;
    }

    let statusData: OtoOrderStatusResponse | null = null;
    try {
      statusData = await OtoCarrierAdapter.authenticatedJson<OtoOrderStatusResponse>(
        '/rest/v2/orderStatus',
        {
          method: 'POST',
          body: JSON.stringify({ orderId: order.orderNumber }),
        },
      );
    } catch {
      const details = await this.fetchOrderDetailsSafe(order.orderNumber);
      if (!details) return null;
      const rawStatus =
        asNonEmptyString(details.orderStatus || details.status || details.dcStatus) || 'unknown';
      const mapped = mapOtoStatusToOrderStatus(rawStatus);
      const trackUrl =
        asNonEmptyString(details.shipment?.trackingURL || details.shipment?.trackingUrl) ||
        asNonEmptyString(details.trackingURL || details.trackingUrl);
      const trackNum = asNonEmptyString(
        details.shipment?.trackingNumber || details.trackingNumber,
      );
      const carrierName = asNonEmptyString(
        details.shipment?.deliveryCompany || details.deliveryCompany,
      );
      return {
        rawStatus,
        ...(mapped ? { mappedOrderStatus: mapped } : {}),
        ...(carrierName ? { carrier: carrierName } : {}),
        ...(trackNum ? { trackingNumber: trackNum } : {}),
        ...(trackUrl ? { trackingUrl: trackUrl } : {}),
      };
    }

    const rawStatus =
      asNonEmptyString(statusData.orderStatus || statusData.status || statusData.dcStatus) ||
      'unknown';
    const mapped = mapOtoStatusToOrderStatus(rawStatus);
    const carrierName = asNonEmptyString(statusData.deliveryCompany || statusData.carrier);
    const trackNum = asNonEmptyString(statusData.trackingNumber);
    const trackUrl = asNonEmptyString(statusData.trackingURL || statusData.trackingUrl);
    const labelUrl = asNonEmptyString(statusData.printAWBURL);

    return {
      rawStatus,
      ...(mapped ? { mappedOrderStatus: mapped } : {}),
      ...(carrierName ? { carrier: carrierName } : {}),
      ...(trackNum ? { trackingNumber: trackNum } : {}),
      ...(trackUrl ? { trackingUrl: trackUrl } : {}),
      ...(labelUrl ? { labelUrl } : {}),
    };
  }
}
