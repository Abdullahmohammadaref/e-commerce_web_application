/**
 * @file otoStatusMap.ts
 * @description Centralized OTO status-to-Karizma OrderStatus translation table
 * covering pickup, transit, delivery, undelivered attempts, and returns.
 */

import type { OrderStatus } from '../../types/order.ts';

const OTO_STATUS_TABLE: Record<string, Extract<OrderStatus, 'shipped' | 'delivered' | 'delivery_failed'>> = {
  pickedup: 'shipped',
  'picked up': 'shipped',
  'in transit': 'shipped',
  intransit: 'shipped',
  outfordelivery: 'shipped',
  'out for delivery': 'shipped',
  shipmentcreated: 'shipped',
  'shipment created': 'shipped',
  arrivedatdestination: 'shipped',
  delivered: 'delivered',
  'undelivered attempt': 'delivery_failed',
  undeliveredattempt: 'delivery_failed',
  'delivery failed': 'delivery_failed',
  deliveryfailed: 'delivery_failed',
  returned: 'delivery_failed',
  'confirmed return': 'delivery_failed',
  confirmedreturn: 'delivery_failed',
  'return in transit': 'delivery_failed',
  'shipment on hold': 'delivery_failed',
  shipmentonhold: 'delivery_failed',
};

export function mapOtoStatusToOrderStatus(
  rawStatus?: string | null,
): Extract<OrderStatus, 'shipped' | 'delivered' | 'delivery_failed'> | null {
  if (!rawStatus || typeof rawStatus !== 'string') return null;
  const key = rawStatus.trim().toLowerCase().replace(/[_-]+/g, ' ');
  return OTO_STATUS_TABLE[key] ?? OTO_STATUS_TABLE[key.replace(/\s+/g, '')] ?? null;
}
