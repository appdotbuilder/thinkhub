
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type LoginInput } from '../schema';
import { authenticateUser } from '../handlers/authenticate_user';

// Test user data
const testUser = {
  email: 'test@example.com',
  password_hash: 'test_password_123',
  first_name: 'John',
  last_name: 'Doe'
};

const loginInput: LoginInput = {
  email: 'test@example.com',
  password: 'test_password_123'
};

describe('authenticateUser', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should authenticate user with valid credentials', async () => {
    // Create test user
    await db.insert(usersTable)
      .values(testUser)
      .execute();

    const result = await authenticateUser(loginInput);

    expect(result).not.toBeNull();
    expect(result!.email).toEqual('test@example.com');
    expect(result!.first_name).toEqual('John');
    expect(result!.last_name).toEqual('Doe');
    expect(result!.password_hash).toEqual('test_password_123');
    expect(result!.subscription_tier).toEqual('free');
    expect(result!.total_points).toEqual(0);
    expect(result!.ai_queries_today).toEqual(0);
    expect(result!.id).toBeTypeOf('number');
    expect(result!.created_at).toBeInstanceOf(Date);
    expect(result!.updated_at).toBeInstanceOf(Date);
  });

  it('should return null for non-existent user', async () => {
    const result = await authenticateUser({
      email: 'nonexistent@example.com',
      password: 'any_password'
    });

    expect(result).toBeNull();
  });

  it('should return null for invalid password', async () => {
    // Create test user
    await db.insert(usersTable)
      .values(testUser)
      .execute();

    const result = await authenticateUser({
      email: 'test@example.com',
      password: 'wrong_password'
    });

    expect(result).toBeNull();
  });

  it('should return null for correct email but case mismatch', async () => {
    // Create test user
    await db.insert(usersTable)
      .values(testUser)
      .execute();

    const result = await authenticateUser({
      email: 'TEST@EXAMPLE.COM',
      password: 'test_password_123'
    });

    expect(result).toBeNull();
  });

  it('should authenticate user with nullable fields', async () => {
    // Create user with minimal required fields
    const minimalUser = {
      email: 'minimal@example.com',
      password_hash: 'minimal_password',
      first_name: 'Jane',
      last_name: null as string | null
    };

    await db.insert(usersTable)
      .values(minimalUser)
      .execute();

    const result = await authenticateUser({
      email: 'minimal@example.com',
      password: 'minimal_password'
    });

    expect(result).not.toBeNull();
    expect(result!.email).toEqual('minimal@example.com');
    expect(result!.first_name).toEqual('Jane');
    expect(result!.last_name).toBeNull();
    expect(result!.avatar_url).toBeNull();
    expect(result!.subscription_expires_at).toBeNull();
    expect(result!.razorpay_customer_id).toBeNull();
  });
});
