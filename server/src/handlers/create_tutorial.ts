
import { db } from '../db';
import { tutorialsTable } from '../db/schema';
import { type CreateTutorialInput, type Tutorial } from '../schema';

export const createTutorial = async (input: CreateTutorialInput): Promise<Tutorial> => {
  try {
    // Insert tutorial record
    const result = await db.insert(tutorialsTable)
      .values({
        title: input.title,
        slug: input.slug,
        description: input.description,
        content: input.content,
        stack: input.stack,
        difficulty: input.difficulty,
        estimated_time: input.estimated_time,
        thumbnail_url: input.thumbnail_url || null,
        is_pro: input.is_pro || false
      })
      .returning()
      .execute();

    const tutorial = result[0];
    return tutorial;
  } catch (error) {
    console.error('Tutorial creation failed:', error);
    throw error;
  }
};
