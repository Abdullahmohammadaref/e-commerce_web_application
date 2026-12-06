/**
 * @file addressController.ts
 * @description Express controller exposing Saudi National Address short-code lookup,
 * map pin reverse geocoding, and explicit button-press address search endpoints.
 */

import type { Request, Response } from 'express';
import { AddressLookupService } from '../services/address/AddressLookupService.ts';

function readStringParam(val: unknown): string {
  return typeof val === 'string' ? val.trim() : '';
}

export async function lookupShortCode(req: Request, res: Response): Promise<void> {
  try {
    const rawCode = readStringParam(req.query.code || req.query.shortCode);
    if (!rawCode) {
      res.status(400).json({ status: 'error', message: 'Short address code is required' });
      return;
    }

    const result = await AddressLookupService.lookupByShortCode(rawCode);
    if (result.status === 'error') {
      res.status(400).json(result);
      return;
    }
    res.status(200).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Address lookup failed';
    res.status(500).json({ status: 'error', message });
  }
}

export async function reverseGeocodePin(req: Request, res: Response): Promise<void> {
  try {
    const lat = Number(req.query.lat);
    const lng = Number(req.query.lng);

    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      res.status(400).json({ status: 'error', message: 'Valid lat and lng coordinates are required' });
      return;
    }

    const result = await AddressLookupService.reverseGeocode(lat, lng);
    res.status(200).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Reverse geocode failed';
    res.status(500).json({ status: 'error', message });
  }
}

export async function searchNationalAddress(req: Request, res: Response): Promise<void> {
  try {
    const q = readStringParam(req.query.q);
    const city = readStringParam(req.query.city);
    const district = readStringParam(req.query.district);
    const street = readStringParam(req.query.street);
    const buildingNumber = readStringParam(req.query.buildingNumber);
    const postCode = readStringParam(req.query.postCode);
    const additionalNumber = readStringParam(req.query.additionalNumber);

    const result = await AddressLookupService.searchAddress({
      ...(q ? { q } : {}),
      ...(city ? { city } : {}),
      ...(district ? { district } : {}),
      ...(street ? { street } : {}),
      ...(buildingNumber ? { buildingNumber } : {}),
      ...(postCode ? { postCode } : {}),
      ...(additionalNumber ? { additionalNumber } : {}),
    });
    res.status(200).json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Address search failed';
    res.status(500).json({ status: 'error', message });
  }
}
