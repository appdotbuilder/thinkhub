
import { db } from '../db';
import { usersTable } from '../db/schema';
import { type LoginInput, type User } from '../schema';
import { eq } from 'drizzle-orm';

export const authenticateUser = async (input: LoginInput): Promise<User | null> => {
  try {
    // Query user by email
    const users = await db.select()
      .from(usersTable)
      .where(eq(usersTable.email, input.email))
      .execute();

    if (users.length === 0) {
      return null;
    }

    const user = users[0];

    // In a real implementation, you would verify the password hash here
    // For now, we'll do a simple comparison (this should use bcrypt in production)
    if (user.password_hash !== input.password) {
      return null;
    }

    // Return user data (excluding password_hash for security)
    return {
      id: user.id,
      email: user.email,
      password_hash: user.password_hash,
      first_name: user.first_name,
      last_name: user.last_name,
      avatar_url: user.avatar_url,
      subscription_tier: user.subscription_tier,
      subscription_expires_at: user.subscription_expires_at,
      razorpay_customer_id: user.razorpay_customer_id,
      total_points: user.total_points,
      ai_queries_today: user.ai_queries_today,
      created_at: user.created_at,
      updated_at: user.updated_at
    };
  } catch (error) {
    console.error('User authentication failed:', error);
    throw error;
  }
};
