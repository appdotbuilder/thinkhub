
import { db } from '../db';
import { challengesTable } from '../db/schema';
import { type Challenge } from '../schema';
import { eq } from 'drizzle-orm';

export const getChallenges = async (): Promise<Challenge[]> => {
  try {
    // Fetch active challenges from database
    const results = await db.select()
      .from(challengesTable)
      .where(eq(challengesTable.is_active, true))
      .execute();

    return results;
  } catch (error) {
    console.error('Failed to fetch challenges:', error);
    throw error;
  }
};
