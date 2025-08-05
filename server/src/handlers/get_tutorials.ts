
import { db } from '../db';
import { tutorialsTable } from '../db/schema';
import { type Tutorial, type SearchInput } from '../schema';
import { and, or, ilike, eq, desc, SQL } from 'drizzle-orm';

export async function getTutorials(input?: SearchInput): Promise<Tutorial[]> {
  try {
    // Set defaults for pagination
    const limit = input?.limit ?? 10;
    const offset = ((input?.page ?? 1) - 1) * limit;

    // Build conditions array for filtering
    const conditions: SQL<unknown>[] = [];

    // Search by query (title or description)
    if (input?.query) {
      conditions.push(
        or(
          ilike(tutorialsTable.title, `%${input.query}%`),
          ilike(tutorialsTable.description, `%${input.query}%`)
        )!
      );
    }

    // Filter by difficulty
    if (input?.difficulty) {
      conditions.push(eq(tutorialsTable.difficulty, input.difficulty));
    }

    // Filter by pro status
    if (input?.is_pro !== undefined) {
      conditions.push(eq(tutorialsTable.is_pro, input.is_pro));
    }

    // Filter by category (stack in this case)
    if (input?.category) {
      // Map category to stack enum values
      const validStacks = ['react', 'python', 'ai', 'nodejs', 'nextjs', 'backend', 'frontend', 'fullstack'];
      if (validStacks.includes(input.category)) {
        conditions.push(eq(tutorialsTable.stack, input.category as any));
      }
    }

    // Build and execute query
    const results = await db
      .select()
      .from(tutorialsTable)
      .where(conditions.length > 0 ? (conditions.length === 1 ? conditions[0] : and(...conditions)) : undefined)
      .orderBy(desc(tutorialsTable.created_at))
      .limit(limit)
      .offset(offset)
      .execute();

    // Return results (no numeric conversion needed for this table)
    return results;
  } catch (error) {
    console.error('Tutorial fetch failed:', error);
    throw error;
  }
}
