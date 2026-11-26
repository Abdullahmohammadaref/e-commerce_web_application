import { describe, it, expect, beforeAll, beforeEach } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcrypt';
import { app } from '../index.js';
import User from '../models/user.model.js';
import { signGuestId, verifyGuestToken } from '../src/middlewares/guestSession.ts';
import {
  signJwtToken,
  verifyJwtToken,
  requireAuth,
  requireStaff,
  requireManager,
  requireAdmin,
} from '../src/middlewares/authMiddleware.ts';

// Add test routes to verify guards directly
beforeAll(() => {
  app.get('/api/admin/metrics', requireAuth, requireStaff, (req, res) => {
    res.status(200).json({ message: 'Authorized staff metrics', user: req.user });
  });

  app.get('/api/admin/executive', requireAuth, requireManager, (req, res) => {
    res.status(200).json({ message: 'Authorized manager executive telemetry', user: req.user });
  });

  app.get('/api/admin/system', requireAuth, requireAdmin, (req, res) => {
    res.status(200).json({ message: 'Authorized root system telemetry', user: req.user });
  });
});

describe('Phase 02: Authentication, Role Security & Guest Session Engine', () => {
  describe('1. Password Complexity & Hashing Security', () => {
    it('rejects registration when password fails complexity criteria', async () => {
      // Missing symbol
      const res1 = await request(app).post('/api/auth/register').send({
        name: 'Weak User',
        email: 'weak1@karizma.sa',
        password: 'Password123',
      });
      expect(res1.status).toBe(400);
      expect(res1.body.message).toContain('Password must be at least 8 characters');

      // Missing number
      const res2 = await request(app).post('/api/auth/register').send({
        name: 'Weak User',
        email: 'weak2@karizma.sa',
        password: 'Password!@#',
      });
      expect(res2.status).toBe(400);

      // Missing uppercase
      const res3 = await request(app).post('/api/auth/register').send({
        name: 'Weak User',
        email: 'weak3@karizma.sa',
        password: 'password123!',
      });
      expect(res3.status).toBe(400);

      // Too short (< 8 chars)
      const res4 = await request(app).post('/api/auth/register').send({
        name: 'Weak User',
        email: 'weak4@karizma.sa',
        password: 'Ab1!',
      });
      expect(res4.status).toBe(400);
    });

    it('successfully registers user with strong password and hashes password with bcrypt', async () => {
      const response = await request(app).post('/api/auth/register').send({
        name: 'Tariq Mansoor',
        email: 'tariq.mansoor@karizma.sa',
        password: 'SecurePass2026!',
        phone: '+966501234567',
      });

      expect(response.status).toBe(201);
      expect(response.body.token).toBeDefined();
      expect(response.body.user).toBeDefined();
      expect(response.body.user.email).toBe('tariq.mansoor@karizma.sa');
      expect(response.body.user.role).toBe('customer');

      // Verify directly from MongoDB that password is encrypted and never plaintext
      const dbUser = await User.findOne({ email: 'tariq.mansoor@karizma.sa' });
      expect(dbUser).not.toBeNull();
      expect(dbUser?.password).not.toBe('SecurePass2026!');
      const isMatch = await bcrypt.compare('SecurePass2026!', dbUser?.password || '');
      expect(isMatch).toBe(true);
    });

    it('rejects duplicate registration with identical email', async () => {
      // First registration
      await request(app).post('/api/auth/register').send({
        name: 'Initial User',
        email: 'duplicate.test@karizma.sa',
        password: 'SecurePass2026!',
      });

      // Second duplicate registration
      const response = await request(app).post('/api/auth/register').send({
        name: 'Duplicate Attempt',
        email: 'duplicate.test@karizma.sa',
        password: 'AnotherPass2026!',
      });

      expect(response.status).toBe(400);
      expect(response.body.message).toContain('already exists');
    });
  });

  describe('2. Customer Authentication & JWT Generation', () => {
    beforeEach(async () => {
      const hashedPassword = await bcrypt.hash('SecurePass2026!', 10);
      await User.create({
        name: 'Tariq Mansoor',
        email: 'tariq.mansoor@karizma.sa',
        password: hashedPassword,
        role: 'customer',
      });
    });

    it('authenticates valid customer credentials and returns JWT token', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'tariq.mansoor@karizma.sa',
        password: 'SecurePass2026!',
      });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe('tariq.mansoor@karizma.sa');

      // Validate JWT signature and payload claims
      const claims = verifyJwtToken(res.body.token);
      expect(claims.email).toBe('tariq.mansoor@karizma.sa');
      expect(claims.role).toBe('customer');
      expect(claims.userId).toBe(res.body.user._id);
    });

    it('rejects incorrect password with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'tariq.mansoor@karizma.sa',
        password: 'WrongPassword999!',
      });

      expect(res.status).toBe(401);
      expect(res.body.message).toContain('Incorrect');
    });

    it('rejects non-existent account with 401', async () => {
      const res = await request(app).post('/api/auth/login').send({
        email: 'ghost@karizma.sa',
        password: 'SecurePass2026!',
      });

      expect(res.status).toBe(401);
    });
  });

  describe('3. Dedicated Staff Portal & Role Authorization', () => {
    let employeeToken: string;
    let managerToken: string;
    let adminToken: string;
    let customerToken: string;

    beforeEach(async () => {
      // Seed employee
      const empPassword = await bcrypt.hash('StaffPass2026!', 10);
      const employee = await User.create({
        name: 'Sara Operations',
        email: 'sara.ops@karizma.sa',
        password: empPassword,
        role: 'employee',
      });
      employeeToken = signJwtToken({
        userId: employee._id.toString(),
        email: employee.email,
        role: employee.role,
      });

      // Seed manager
      const mgrPassword = await bcrypt.hash('ManagerPass2026!', 10);
      const manager = await User.create({
        name: 'Fahad Manager',
        email: 'fahad.mgr@karizma.sa',
        password: mgrPassword,
        role: 'manager',
      });
      managerToken = signJwtToken({
        userId: manager._id.toString(),
        email: manager.email,
        role: manager.role,
      });

      // Seed admin (owner/developer)
      const adminPassword = await bcrypt.hash('AdminPass2026!', 10);
      const admin = await User.create({
        name: 'Root Administrator',
        email: 'root.admin@karizma.sa',
        password: adminPassword,
        role: 'admin',
      });
      adminToken = signJwtToken({
        userId: admin._id.toString(),
        email: admin.email,
        role: admin.role,
      });

      // Customer
      const custPassword = await bcrypt.hash('CustomerPass2026!', 10);
      const cust = await User.create({
        name: 'Regular Customer',
        email: 'regular.cust@karizma.sa',
        password: custPassword,
        role: 'customer',
      });
      customerToken = signJwtToken({
        userId: cust._id.toString(),
        email: cust.email,
        role: cust.role,
      });
    });

    it('allows employee, manager, and admin login via /api/auth/admin-login', async () => {
      const empRes = await request(app).post('/api/auth/admin-login').send({
        email: 'sara.ops@karizma.sa',
        password: 'StaffPass2026!',
      });
      expect(empRes.status).toBe(200);
      expect(empRes.body.user.role).toBe('employee');

      const mgrRes = await request(app).post('/api/auth/admin-login').send({
        email: 'fahad.mgr@karizma.sa',
        password: 'ManagerPass2026!',
      });
      expect(mgrRes.status).toBe(200);
      expect(mgrRes.body.user.role).toBe('manager');

      const adminRes = await request(app).post('/api/auth/admin-login').send({
        email: 'root.admin@karizma.sa',
        password: 'AdminPass2026!',
      });
      expect(adminRes.status).toBe(200);
      expect(adminRes.body.user.role).toBe('admin');
    });

    it('rejects regular customer attempting to authenticate via admin-login with 403', async () => {
      const res = await request(app).post('/api/auth/admin-login').send({
        email: 'regular.cust@karizma.sa',
        password: 'CustomerPass2026!',
      });

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('Access restricted to staff accounts');
    });

    it('blocks unauthenticated access to staff route with 401', async () => {
      const res = await request(app).get('/api/admin/metrics');
      expect(res.status).toBe(401);
    });

    it('blocks customer account from accessing staff metrics with 403 Forbidden', async () => {
      const res = await request(app)
        .get('/api/admin/metrics')
        .set('Authorization', `Bearer ${customerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('Access restricted to staff accounts');
    });

    it('grants staff employee access to /api/admin/metrics with 200 OK', async () => {
      const res = await request(app)
        .get('/api/admin/metrics')
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toContain('Authorized staff metrics');
    });

    it('blocks staff employee from accessing manager-only route with 403 Forbidden', async () => {
      const res = await request(app)
        .get('/api/admin/executive')
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('Access restricted to managers');
    });

    it('grants manager access to manager-only executive route with 200 OK', async () => {
      const res = await request(app)
        .get('/api/admin/executive')
        .set('Authorization', `Bearer ${managerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.message).toContain('Authorized manager executive telemetry');
    });

    it('blocks store manager from accessing root admin-only route with 403 Forbidden', async () => {
      const res = await request(app)
        .get('/api/admin/system')
        .set('Authorization', `Bearer ${managerToken}`);

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('Access restricted to administrators');
    });

    it('grants root admin full access to all tiers: staff, manager, and system routes', async () => {
      const staffRes = await request(app)
        .get('/api/admin/metrics')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(staffRes.status).toBe(200);

      const mgrRes = await request(app)
        .get('/api/admin/executive')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(mgrRes.status).toBe(200);

      const sysRes = await request(app)
        .get('/api/admin/system')
        .set('Authorization', `Bearer ${adminToken}`);
      expect(sysRes.status).toBe(200);
      expect(sysRes.body.message).toContain('Authorized root system telemetry');
    });
  });

  describe('4. Guest Session Engine & HMAC Security (Middleware)', () => {
    it('issues signed guest session header and cookie when none is provided', async () => {
      const res = await request(app).get('/product');
      const signedHeader = res.headers['x-guest-session'] as string;
      expect(signedHeader).toBeDefined();

      // Verify the HMAC token is cryptographically valid
      const verifiedId = verifyGuestToken(signedHeader);
      expect(verifiedId).toBeTruthy();

      // Verify cookie
      const cookieHeader = res.headers['set-cookie'];
      expect(cookieHeader).toBeDefined();
      expect(JSON.stringify(cookieHeader)).toContain('kz_guest_session');
    });

    it('preserves existing guest session when a valid HMAC-signed token is supplied', async () => {
      const existingGuestId = '12345678-1234-4000-8000-123456789abc';
      const signedToken = signGuestId(existingGuestId);

      const res = await request(app)
        .get('/product')
        .set('x-guest-session', signedToken);

      expect(res.headers['x-guest-session']).toBe(signedToken);
      const verifiedId = verifyGuestToken(res.headers['x-guest-session'] as string);
      expect(verifiedId).toBe(existingGuestId);
    });

    it('detects forged or tampered guest session and issues a fresh signed token', async () => {
      const forgedToken = 'fake-uuid-123.bogus_signature_that_fails_hmac';

      const res = await request(app)
        .get('/product')
        .set('x-guest-session', forgedToken);

      const freshToken = res.headers['x-guest-session'] as string;
      expect(freshToken).toBeDefined();
      expect(freshToken).not.toBe(forgedToken);

      // The new session is signed and valid
      const verifiedId = verifyGuestToken(freshToken);
      expect(verifiedId).toBeTruthy();
      expect(verifiedId).not.toBe('fake-uuid-123');
    });
  });

  describe('5. Post-Guest-Checkout Password Setup', () => {
    it('allows authenticated customer to set/update account password with complexity check', async () => {
      const password = await bcrypt.hash('InitialPass2026!', 10);
      const user = await User.create({
        name: 'Guest Claimer',
        email: 'claimer@karizma.sa',
        password,
        role: 'customer',
      });

      const token = signJwtToken({
        userId: user._id.toString(),
        email: user.email,
        role: user.role,
      });

      // Attempt weak password
      const weakRes = await request(app)
        .post('/api/auth/set-password')
        .set('Authorization', `Bearer ${token}`)
        .send({ password: 'simple' });
      expect(weakRes.status).toBe(400);

      // Update with valid strong password
      const updateRes = await request(app)
        .post('/api/auth/set-password')
        .set('Authorization', `Bearer ${token}`)
        .send({ password: 'BrandNewPass2026!' });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.message).toContain('successfully');

      // Verify customer can now log in with the updated password
      const reloginRes = await request(app).post('/api/auth/login').send({
        email: 'claimer@karizma.sa',
        password: 'BrandNewPass2026!',
      });
      expect(reloginRes.status).toBe(200);
      expect(reloginRes.body.token).toBeDefined();
    });
  });

  describe('6. Bilingual User Profile (English Mandatory & Optional Arabic Name)', () => {
    it('registers a user with mandatory English name and optional Arabic name, and allows updating profile', async () => {
      const regRes = await request(app).post('/api/auth/register').send({
        name: 'Khalid Al-Saud',
        nameAr: 'خالد آل سعود',
        email: 'khalid.bilingual@karizma.sa',
        password: 'SecurePass2026!',
      });

      expect(regRes.status).toBe(201);
      expect(regRes.body.user.name).toBe('Khalid Al-Saud');
      expect(regRes.body.user.nameAr).toBe('خالد آل سعود');

      const token = regRes.body.token;

      // Reject empty English name on profile update
      const invalidUpdate = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: '   ', nameAr: 'اسم عربي' });
      expect(invalidUpdate.status).toBe(400);

      // Update English name and clear/change Arabic name
      const updateRes = await request(app)
        .put('/api/auth/profile')
        .set('Authorization', `Bearer ${token}`)
        .send({ name: 'Khalid Faisal', nameAr: 'خالد فيصل' });
      expect(updateRes.status).toBe(200);
      expect(updateRes.body.user.name).toBe('Khalid Faisal');
      expect(updateRes.body.user.nameAr).toBe('خالد فيصل');

      // Verify /me returns updated bilingual profile
      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);
      expect(meRes.status).toBe(200);
      expect(meRes.body.user.name).toBe('Khalid Faisal');
      expect(meRes.body.user.nameAr).toBe('خالد فيصل');
    });

    it('registers customer cleanly without requiring a name and supports international dial codes', async () => {
      const regRes = await request(app).post('/api/auth/register').send({
        email: 'minimal.buyer@karizma.sa',
        password: 'SecurePass2026!',
        phone: '+971501234567',
      });

      expect(regRes.status).toBe(201);
      expect(regRes.body.user.email).toBe('minimal.buyer@karizma.sa');
      expect(regRes.body.user.name).toBe('minimal.buyer');
      expect(regRes.body.user.phone).toBe('+971501234567');
      expect(regRes.body.user.role).toBe('customer');
    });
  });
});
