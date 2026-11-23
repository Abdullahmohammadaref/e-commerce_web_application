/**
 * @file guestSession.ts
 * @description Anonymous guest session engine. Issues and cryptographically validates
 * HMAC-signed session UUIDs via cookies and headers to support seamless guest checkout.
 */

import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';

declare global {
  namespace Express {
    interface Request {
      guestId?: string;
      signedGuestSession?: string;
    }
  }
}

const SESSION_SECRET = process.env.SESSION_SECRET || 'karizma_default_guest_session_secret_2026';

/**
 * Creates an HMAC signature for a guest UUID.
 */
export function signGuestId(guestId: string, secret = SESSION_SECRET): string {
  const signature = crypto.createHmac('sha256', secret).update(guestId).digest('hex');
  return `${guestId}.${signature}`;
}

/**
 * Verifies a signed guest token. Returns the guestId if valid, null otherwise.
 */
export function verifyGuestToken(token: string, secret = SESSION_SECRET): string | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [uuid, signature] = parts;
  if (!uuid || !signature) return null;

  const expectedSignature = crypto.createHmac('sha256', secret).update(uuid).digest('hex');
  // Constant-time comparison to prevent timing attacks
  if (
    signature.length === expectedSignature.length &&
    crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))
  ) {
    return uuid;
  }
  return null;
}

/**
 * Helper to extract cookie by name from cookie header string.
 */
function getCookie(cookieHeader: string | undefined, name: string): string | undefined {
  if (!cookieHeader) return undefined;
  const regex = new RegExp(`(?:^|;\\s*)${name}=([^;]*)`);
  const match = regex.exec(cookieHeader);
  return match?.[1] ? decodeURIComponent(match[1]) : undefined;
}

/**
 * Guest Session Middleware
 * Inspects `x-guest-session` header or `kz_guest_session` cookie.
 * Generates an HMAC-signed UUID if missing or invalid.
 * Attaches `req.guestId` to Express Request and ensures response headers are set.
 */
export function guestSession(req: Request, res: Response, next: NextFunction): void {
  const headerToken = req.headers['x-guest-session'];
  const rawToken =
    typeof headerToken === 'string'
      ? headerToken
      : Array.isArray(headerToken)
        ? headerToken[0]
        : getCookie(req.headers.cookie, 'kz_guest_session');

  let validGuestId: string | null = null;
  if (rawToken) {
    validGuestId = verifyGuestToken(rawToken);
  }

  let finalSignedToken: string;
  if (validGuestId) {
    req.guestId = validGuestId;
    finalSignedToken = rawToken as string;
  } else {
    const newGuestId = crypto.randomUUID();
    finalSignedToken = signGuestId(newGuestId);
    req.guestId = newGuestId;
  }

  req.signedGuestSession = finalSignedToken;
  res.setHeader('x-guest-session', finalSignedToken);

  // Set cookie for browser sessions (1 year duration)
  res.cookie('kz_guest_session', finalSignedToken, {
    maxAge: 365 * 24 * 60 * 60 * 1000,
    httpOnly: false, // Accessible to client scripts if needed, or secure
    sameSite: 'lax',
    path: '/',
  });

  next();
}
