
import { db } from '../db';
import { resourcesTable } from '../db/schema';
import { type Resource, type SearchInput } from '../schema';
import { and, ilike, eq, desc, SQL } from 'drizzle-orm';

export async function getResources(input?: SearchInput): Promise<Resource[]> {
  try {
    // Apply pagination defaults
    const limit = input?.limit ?? 10;
    const page = input?.page ?? 1;
    const offset = (page - 1) * limit;

    // Build conditions array
    const conditions: SQL<unknown>[] = [];

    if (input?.query) {
      conditions.push(ilike(resourcesTable.title, `%${input.query}%`));
    }

    if (input?.category) {
      conditions.push(eq(resourcesTable.category, input.category as any));
    }

    if (input?.is_pro !== undefined) {
      conditions.push(eq(resourcesTable.is_pro, input.is_pro));
    }

    // Build query based on whether we have conditions
    let results;
    
    if (conditions.length > 0) {
      results = await db.select()
        .from(resourcesTable)
        .where(conditions.length === 1 ? conditions[0] : and(...conditions))
        .orderBy(desc(resourcesTable.created_at))
        .limit(limit)
        .offset(offset);
    } else {
      results = await db.select()
        .from(resourcesTable)
        .orderBy(desc(resourcesTable.created_at))
        .limit(limit)
        .offset(offset);
    }

    return results;
  } catch (error) {
    console.error('Resource retrieval failed:', error);
    throw error;
  }
}
