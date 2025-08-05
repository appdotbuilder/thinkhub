
import { db } from '../db';
import { resourcesTable } from '../db/schema';
import { type CreateResourceInput, type Resource } from '../schema';

export async function createResource(input: CreateResourceInput): Promise<Resource> {
  try {
    // Insert resource record
    const result = await db.insert(resourcesTable)
      .values({
        title: input.title,
        description: input.description,
        category: input.category,
        file_url: input.file_url,
        thumbnail_url: input.thumbnail_url || null,
        is_pro: input.is_pro || false
        // download_count defaults to 0 via schema
        // created_at and updated_at default to now() via schema
      })
      .returning()
      .execute();

    // Return the created resource
    const resource = result[0];
    return {
      ...resource,
      // No numeric conversions needed - all fields are already correct types
    };
  } catch (error) {
    console.error('Resource creation failed:', error);
    throw error;
  }
}
