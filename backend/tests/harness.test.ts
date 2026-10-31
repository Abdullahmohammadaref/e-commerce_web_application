import { describe, it, expect } from 'vitest';
import mongoose from 'mongoose';

describe('Phase 01: Zero-Pollution In-Memory Test Harness', () => {
  it('verifies mongoose is connected to ephemeral in-memory database', () => {
    expect(mongoose.connection.readyState).toBe(1);
    expect(mongoose.connection.host).toBe('127.0.0.1');
  });

  it('verifies environment is strictly isolated test environment and never touches Atlas', () => {
    expect(process.env.NODE_ENV).toBe('test');
    expect(process.env.MONGODB_CONNECTION_STRING).toBeUndefined();
    const uri = mongoose.connection.getClient().options?.hosts?.[0];
    expect(uri).toBeDefined();
    // Verify connection host is local, never mongodb.net or cloud
    expect(mongoose.connection.host).not.toContain('mongodb.net');
  });

  it('writes a dummy document to an ephemeral test collection and verifies persistence', async () => {
    const TestSchema = new mongoose.Schema({
      name: { type: String, required: true },
      type: { type: String, required: true },
      createdAt: { type: Date, default: Date.now },
    });

    const TestModel = mongoose.model('HarnessCheck', TestSchema);

    const doc = await TestModel.create({
      name: 'Isolated Fixture Test',
      type: 'HarnessVerification',
    });

    expect(doc._id).toBeDefined();

    const retrieved = await TestModel.findById(doc._id).lean();
    expect(retrieved).not.toBeNull();
    expect(retrieved?.name).toBe('Isolated Fixture Test');

    const count = await TestModel.countDocuments();
    expect(count).toBe(1);
  });
});
