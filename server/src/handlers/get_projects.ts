
import { db } from '../db';
import { projectsTable } from '../db/schema';
import { type Project, type SearchInput } from '../schema';
import { and, eq, ilike, desc, SQL } from 'drizzle-orm';

export const getProjects = async (input?: SearchInput): Promise<Project[]> => {
  try {
    // Build conditions array for filtering
    const conditions: SQL<unknown>[] = [];

    if (input?.query) {
      conditions.push(ilike(projectsTable.title, `%${input.query}%`));
    }

    if (input?.difficulty) {
      conditions.push(eq(projectsTable.difficulty, input.difficulty));
    }

    if (input?.is_pro !== undefined) {
      conditions.push(eq(projectsTable.is_pro, input.is_pro));
    }

    // Calculate pagination
    const limit = input?.limit || 10;
    const page = input?.page || 1;
    const offset = (page - 1) * limit;

    // Build and execute query in one statement
    const results = await db.select()
      .from(projectsTable)
      .where(conditions.length > 0 
        ? (conditions.length === 1 ? conditions[0] : and(...conditions))
        : undefined
      )
      .orderBy(desc(projectsTable.created_at))
      .limit(limit)
      .offset(offset)
      .execute();

    // Convert tech_stack from JSON to array and ensure all fields are properly typed
    return results.map(project => ({
      ...project,
      tech_stack: Array.isArray(project.tech_stack) ? project.tech_stack : []
    }));
  } catch (error) {
    console.error('Get projects failed:', error);
    throw error;
  }
};
