
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { subscriptionsTable, usersTable } from '../db/schema';
import { type CreateSubscriptionInput } from '../schema';
import { createSubscription } from '../handlers/create_subscription';
import { eq } from 'drizzle-orm';

describe('createSubscription', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  let testUserId: number;

  beforeEach(async () => {
    // Create a test user first
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashedpassword',
        first_name: 'Test',
        last_name: 'User'
      })
      .returning()
      .execute();

    testUserId = userResult[0].id;
  });

  it('should create a monthly subscription', async () => {
    const testInput: CreateSubscriptionInput = {
      user_id: testUserId,
      plan: 'monthly',
      razorpay_payment_id: 'pay_12345'
    };

    const result = await createSubscription(testInput);

    // Basic field validation
    expect(result.user_id).toEqual(testUserId);
    expect(result.plan).toEqual('monthly');
    expect(result.status).toEqual('active');
    expect(result.amount).toEqual(199);
    expect(result.currency).toEqual('INR');
    expect(result.razorpay_subscription_id).toEqual('razorpay_sub_pay_12345');
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.expires_at).toBeInstanceOf(Date);

    // Verify expiration date is roughly 1 month from now
    const now = new Date();
    const expectedExpiry = new Date();
    expectedExpiry.setMonth(expectedExpiry.getMonth() + 1);
    const timeDiff = Math.abs(result.expires_at.getTime() - expectedExpiry.getTime());
    expect(timeDiff).toBeLessThan(60000); // Within 1 minute
  });

  it('should create a yearly subscription', async () => {
    const testInput: CreateSubscriptionInput = {
      user_id: testUserId,
      plan: 'yearly',
      razorpay_payment_id: 'pay_67890'
    };

    const result = await createSubscription(testInput);

    expect(result.plan).toEqual('yearly');
    expect(result.amount).toEqual(999);

    // Verify expiration date is roughly 12 months from now
    const expectedExpiry = new Date();
    expectedExpiry.setMonth(expectedExpiry.getMonth() + 12);
    const timeDiff = Math.abs(result.expires_at.getTime() - expectedExpiry.getTime());
    expect(timeDiff).toBeLessThan(60000); // Within 1 minute
  });

  it('should save subscription to database', async () => {
    const testInput: CreateSubscriptionInput = {
      user_id: testUserId,
      plan: 'monthly',
      razorpay_payment_id: 'pay_test'
    };

    const result = await createSubscription(testInput);

    // Query database to verify subscription was saved
    const subscriptions = await db.select()
      .from(subscriptionsTable)
      .where(eq(subscriptionsTable.id, result.id))
      .execute();

    expect(subscriptions).toHaveLength(1);
    expect(subscriptions[0].user_id).toEqual(testUserId);
    expect(subscriptions[0].plan).toEqual('monthly');
    expect(subscriptions[0].status).toEqual('active');
    expect(parseFloat(subscriptions[0].amount)).toEqual(199);
    expect(subscriptions[0].razorpay_subscription_id).toEqual('razorpay_sub_pay_test');
  });

  it('should update user subscription tier', async () => {
    const testInput: CreateSubscriptionInput = {
      user_id: testUserId,
      plan: 'monthly',
      razorpay_payment_id: 'pay_upgrade'
    };

    const result = await createSubscription(testInput);

    // Verify user's subscription tier was updated
    const users = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, testUserId))
      .execute();

    expect(users).toHaveLength(1);
    expect(users[0].subscription_tier).toEqual('pro');
    expect(users[0].subscription_expires_at).toBeInstanceOf(Date);
    
    // Verify expiration dates match
    const timeDiff = Math.abs(users[0].subscription_expires_at!.getTime() - result.expires_at.getTime());
    expect(timeDiff).toBeLessThan(1000); // Within 1 second
  });

  it('should throw error for non-existent user', async () => {
    const testInput: CreateSubscriptionInput = {
      user_id: 99999, // Non-existent user ID
      plan: 'monthly',
      razorpay_payment_id: 'pay_invalid'
    };

    await expect(createSubscription(testInput)).rejects.toThrow(/user not found/i);
  });

  it('should verify numeric amount conversion', async () => {
    const testInput: CreateSubscriptionInput = {
      user_id: testUserId,
      plan: 'yearly',
      razorpay_payment_id: 'pay_numeric'
    };

    const result = await createSubscription(testInput);

    // Verify returned amount is a number
    expect(typeof result.amount).toBe('number');
    expect(result.amount).toEqual(999);

    // Verify database stores it as string but we can parse it back
    const dbResult = await db.select()
      .from(subscriptionsTable)
      .where(eq(subscriptionsTable.id, result.id))
      .execute();

    expect(typeof dbResult[0].amount).toBe('string');
    expect(parseFloat(dbResult[0].amount)).toEqual(999);
  });
});
