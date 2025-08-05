
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type CreateUserInput, type User } from '../schema';

export const createUser = async (input: CreateUserInput): Promise<User> => {
  try {
    // Hash the password using Bun's built-in password hashing
    const password_hash = await Bun.password.hash(input.password);

    // Insert user record
    const result = await db.insert(usersTable)
      .values({
        email: input.email,
        password_hash,
        first_name: input.first_name,
        last_name: input.last_name || null
      })
      .returning()
      .execute();

    const user = result[0];
    return {
      ...user,
      subscription_expires_at: user.subscription_expires_at,
      last_name: user.last_name,
      avatar_url: user.avatar_url,
      razorpay_customer_id: user.razorpay_customer_id
    };
  } catch (error) {
    console.error('User creation failed:', error);
    throw error;
  }
};
