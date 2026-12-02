/**
 * @file addressController.ts
 * @description National address endpoints for checkout: short address code lookup and map-pin reverse
 * geocoding through AddressLookupService. Always answers 200 with a status so the checkout can fall back
 * to manual entry; the SPL key never leaves the backend.
 */

import type { Request, Response } from 'express';
import { AddressLookupService } from '../services/address/AddressLookupService.ts';

/**
 * GET /api/address/lookup?shortCode=RRRD2929
 */
export async function lookupShortCode(req: Request, res: Response): Promise<void> {
  const raw = typeof req.query.shortCode === 'string' ? req.query.shortCode.slice(0, 20) : '';
  try {
    const result = await AddressLookupService.lookupShortCode(raw);
    res.status(200).json({ provider: AddressLookupService.providerId(), ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'lookup failed';
    console.warn('[address] lookup error:', message);
    res.status(200).json({ provider: AddressLookupService.providerId(), status: 'unavailable' });
  }
}

/**
 * GET /api/address/reverse?lat=&lng=
 */
export async function reverseGeocode(req: Request, res: Response): Promise<void> {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  try {
    const result = await AddressLookupService.reverseGeocode({ lat, lng });
    res.status(200).json({ provider: AddressLookupService.providerId(), ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'reverse lookup failed';
    console.warn('[address] reverse error:', message);
    res.status(200).json({ provider: AddressLookupService.providerId(), status: 'unavailable' });
  }
}
