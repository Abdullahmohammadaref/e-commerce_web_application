/**
 * @file authMiddleware.ts
 * @description Authentication & RBAC security bouncer. Validates JWT tokens and enforces
 * role access tiers (customer, employee, manager, admin) on protected Express routes.
 */

import type { Request, Response, NextFunction } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import type { JwtUserPayload } from '../types/auth.ts';

declare global {
  namespace Express {
    interface Request {
      user?: JwtUserPayload;
    }
  }
}

const JWT_SECRET = process.env.JWT_SECRET || 'karizma_jwt_super_secret_key_2026';

/**
 * Signs a JWT token with the user payload.
 */
export function signJwtToken(payload: JwtUserPayload, expiresIn: SignOptions['expiresIn'] = '7d'): string {
  const options: SignOptions = { expiresIn };
  return jwt.sign(payload, JWT_SECRET, options);
}

/**
 * Verifies a JWT token and returns the decoded payload.
 */
export function verifyJwtToken(token: string): JwtUserPayload {
  return jwt.verify(token, JWT_SECRET) as JwtUserPayload;
}

/**
 * Extracts Bearer token from Authorization header or cookie.
 */
function extractToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7).trim();
  }

  // Fallback to cookie if present
  if (req.headers.cookie) {
    const match = /(?:^|;\s*)kz_token=([^;]*)/.exec(req.headers.cookie);
    if (match?.[1]) {
      return decodeURIComponent(match[1]);
    }
  }

  return null;
}

/**
 * Middleware: requireAuth
 * Requires a valid JWT token. Attaches decoded payload to req.user.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractToken(req);

  if (!token) {
    res.status(401).json({ message: 'Authentication required' });
    return;
  }

  try {
    const decoded = verifyJwtToken(token);
    req.user = decoded;
    next();
  } catch (_error) {
    res.status(401).json({ message: 'Invalid or expired authentication token' });
  }
}

/**
 * Middleware: optionalAuth
 * Populates req.user when a valid JWT token is present without rejecting unauthenticated callers.
 */
export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (token) {
    try {
      req.user = verifyJwtToken(token);
    } catch (_error) {
      // Ignore invalid or expired optional tokens cleanly
    }
  }
  next();
}

/**
 * Middleware: requireStaff
 * Requires authenticated user with 'employee', 'manager', or 'admin' role.
 */
export function requireStaff(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ message: 'Authentication required' });
    return;
  }

  if (!['employee', 'manager', 'admin'].includes(req.user.role)) {
    res.status(403).json({ message: 'Access restricted to staff accounts' });
    return;
  }

  next();
}

/**
 * Middleware: requireManager
 * Requires authenticated user with 'manager' or 'admin' role.
 */
export function requireManager(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ message: 'Authentication required' });
    return;
  }

  if (!['manager', 'admin'].includes(req.user.role)) {
    res.status(403).json({ message: 'Access restricted to managers' });
    return;
  }

  next();
}

/**
 * Middleware: requireAdmin
 * Requires authenticated user with strictly 'admin' role.
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.user) {
    res.status(401).json({ message: 'Authentication required' });
    return;
  }

  if (req.user.role !== 'admin') {
    res.status(403).json({ message: 'Access restricted to administrators' });
    return;
  }

  next();
}
