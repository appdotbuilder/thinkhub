
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type CreateUserInput } from '../schema';
import { createUser } from '../handlers/create_user';
import { eq } from 'drizzle-orm';

const testInput: CreateUserInput = {
  email: 'test@example.com',
  password: 'securepassword123',
  first_name: 'John',
  last_name: 'Doe'
};

const testInputMinimal: CreateUserInput = {
  email: 'minimal@example.com',
  password: 'password123',
  first_name: 'Jane'
};

describe('createUser', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a user with all fields', async () => {
    const result = await createUser(testInput);

    // Basic field validation
    expect(result.email).toEqual('test@example.com');
    expect(result.first_name).toEqual('John');
    expect(result.last_name).toEqual('Doe');
    expect(result.subscription_tier).toEqual('free');
    expect(result.total_points).toEqual(0);
    expect(result.ai_queries_today).toEqual(0);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);

    // Password should be hashed, not plain text
    expect(result.password_hash).not.toEqual('securepassword123');
    expect(result.password_hash).toBeDefined();
    expect(result.password_hash.length).toBeGreaterThan(20);

    // Nullable fields should be null by default
    expect(result.avatar_url).toBeNull();
    expect(result.subscription_expires_at).toBeNull();
    expect(result.razorpay_customer_id).toBeNull();
  });

  it('should create a user with minimal fields', async () => {
    const result = await createUser(testInputMinimal);

    expect(result.email).toEqual('minimal@example.com');
    expect(result.first_name).toEqual('Jane');
    expect(result.last_name).toBeNull();
    expect(result.subscription_tier).toEqual('free');
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should save user to database', async () => {
    const result = await createUser(testInput);

    const users = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, result.id))
      .execute();

    expect(users).toHaveLength(1);
    expect(users[0].email).toEqual('test@example.com');
    expect(users[0].first_name).toEqual('John');
    expect(users[0].last_name).toEqual('Doe');
    expect(users[0].subscription_tier).toEqual('free');
    expect(users[0].total_points).toEqual(0);
    expect(users[0].ai_queries_today).toEqual(0);
    expect(users[0].created_at).toBeInstanceOf(Date);
    expect(users[0].updated_at).toBeInstanceOf(Date);
  });

  it('should hash password correctly', async () => {
    const result = await createUser(testInput);

    // Verify password hash is different from original
    expect(result.password_hash).not.toEqual('securepassword123');
    
    // Verify password can be verified with Bun's password verification
    const isValid = await Bun.password.verify('securepassword123', result.password_hash);
    expect(isValid).toBe(true);

    // Verify wrong password fails verification
    const isInvalid = await Bun.password.verify('wrongpassword', result.password_hash);
    expect(isInvalid).toBe(false);
  });

  it('should enforce unique email constraint', async () => {
    await createUser(testInput);

    // Try to create another user with same email
    const duplicateInput: CreateUserInput = {
      email: 'test@example.com',
      password: 'differentpassword',
      first_name: 'Different',
      last_name: 'User'
    };

    await expect(createUser(duplicateInput)).rejects.toThrow(/duplicate key value/i);
  });

  it('should handle different password lengths', async () => {
    const shortPasswordInput: CreateUserInput = {
      email: 'short@example.com',
      password: 'abc12345', // 8 characters minimum
      first_name: 'Short'
    };

    const longPasswordInput: CreateUserInput = {
      email: 'long@example.com',
      password: 'this_is_a_very_long_password_with_many_characters_123456789',
      first_name: 'Long'
    };

    const shortResult = await createUser(shortPasswordInput);
    const longResult = await createUser(longPasswordInput);

    expect(shortResult.password_hash).toBeDefined();
    expect(longResult.password_hash).toBeDefined();
    expect(shortResult.password_hash).not.toEqual(longResult.password_hash);

    // Both should verify correctly
    expect(await Bun.password.verify('abc12345', shortResult.password_hash)).toBe(true);
    expect(await Bun.password.verify('this_is_a_very_long_password_with_many_characters_123456789', longResult.password_hash)).toBe(true);
  });

  it('should set correct default values', async () => {
    const result = await createUser(testInputMinimal);

    expect(result.subscription_tier).toEqual('free');
    expect(result.total_points).toEqual(0);
    expect(result.ai_queries_today).toEqual(0);
    expect(result.avatar_url).toBeNull();
    expect(result.subscription_expires_at).toBeNull();
    expect(result.razorpay_customer_id).toBeNull();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });
});
