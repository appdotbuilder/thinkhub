
import { db } from '../db';
import { userProgressTable, usersTable } from '../db/schema';
import { type UpdateProgressInput, type UserProgress } from '../schema';
import { eq, and } from 'drizzle-orm';

export const updateUserProgress = async (input: UpdateProgressInput): Promise<UserProgress> => {
  try {
    // First verify the user exists
    const user = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, input.user_id))
      .execute();

    if (user.length === 0) {
      throw new Error(`User with id ${input.user_id} not found`);
    }

    // Check if progress record already exists
    const existingProgress = await db.select()
      .from(userProgressTable)
      .where(and(
        eq(userProgressTable.user_id, input.user_id),
        eq(userProgressTable.content_type, input.content_type),
        eq(userProgressTable.content_id, input.content_id)
      ))
      .execute();

    let result;

    if (existingProgress.length > 0) {
      // Update existing progress record
      const updateData: any = {
        progress_data: JSON.parse(input.progress_data), // Store as JSON object
        updated_at: new Date()
      };

      if (input.is_completed !== undefined) {
        updateData.is_completed = input.is_completed;
        updateData.completed_at = input.is_completed ? new Date() : null;
      }

      const updated = await db.update(userProgressTable)
        .set(updateData)
        .where(eq(userProgressTable.id, existingProgress[0].id))
        .returning()
        .execute();

      result = updated[0];
    } else {
      // Create new progress record
      const inserted = await db.insert(userProgressTable)
        .values({
          user_id: input.user_id,
          content_type: input.content_type,
          content_id: input.content_id,
          progress_data: JSON.parse(input.progress_data), // Store as JSON object
          is_completed: input.is_completed || false,
          completed_at: input.is_completed ? new Date() : null
        })
        .returning()
        .execute();

      result = inserted[0];
    }

    // Convert progress_data from object back to string for return type
    return {
      ...result,
      progress_data: JSON.stringify(result.progress_data)
    };
  } catch (error) {
    console.error('Update user progress failed:', error);
    throw error;
  }
};
