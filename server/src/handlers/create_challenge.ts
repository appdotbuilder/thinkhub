
import { db } from '../db';
import { challengesTable } from '../db/schema';
import { type CreateChallengeInput, type Challenge } from '../schema';

export const createChallenge = async (input: CreateChallengeInput): Promise<Challenge> => {
  try {
    // Insert challenge record
    const result = await db.insert(challengesTable)
      .values({
        title: input.title,
        description: input.description,
        type: input.type,
        points: input.points,
        start_date: input.start_date,
        end_date: input.end_date,
        is_active: input.is_active ?? true // Use Zod default or explicit value
      })
      .returning()
      .execute();

    // Return the created challenge
    const challenge = result[0];
    return challenge;
  } catch (error) {
    console.error('Challenge creation failed:', error);
    throw error;
  }
};
