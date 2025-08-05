
import { db } from '../db';
import { subscriptionsTable, usersTable } from '../db/schema';
import { type CreateSubscriptionInput, type Subscription } from '../schema';
import { eq } from 'drizzle-orm';

export const createSubscription = async (input: CreateSubscriptionInput): Promise<Subscription> => {
  try {
    // Verify user exists
    const existingUser = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, input.user_id))
      .execute();

    if (existingUser.length === 0) {
      throw new Error('User not found');
    }

    // Calculate amount and expiration based on plan
    const amount = input.plan === 'monthly' ? 199 : 999;
    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + (input.plan === 'monthly' ? 1 : 12));

    // Create subscription record
    const result = await db.insert(subscriptionsTable)
      .values({
        user_id: input.user_id,
        razorpay_subscription_id: `razorpay_sub_${input.razorpay_payment_id}`,
        plan: input.plan,
        status: 'active',
        amount: amount.toString(), // Convert number to string for decimal column
        currency: 'INR',
        expires_at: expiresAt
      })
      .returning()
      .execute();

    // Update user's subscription tier and expiration
    await db.update(usersTable)
      .set({
        subscription_tier: 'pro',
        subscription_expires_at: expiresAt,
        updated_at: new Date()
      })
      .where(eq(usersTable.id, input.user_id))
      .execute();

    // Convert numeric fields back to numbers before returning
    const subscription = result[0];
    return {
      ...subscription,
      amount: parseFloat(subscription.amount) // Convert string back to number
    };
  } catch (error) {
    console.error('Subscription creation failed:', error);
    throw error;
  }
};
