
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { resourcesTable } from '../db/schema';
import { type CreateResourceInput } from '../schema';
import { createResource } from '../handlers/create_resource';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testInput: CreateResourceInput = {
  title: 'React Hooks Cheatsheet',
  description: 'Complete guide to React hooks with examples',
  category: 'cheatsheet',
  file_url: 'https://example.com/react-hooks-cheatsheet.pdf',
  thumbnail_url: 'https://example.com/thumbnail.jpg',
  is_pro: false
};

describe('createResource', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a resource with all fields', async () => {
    const result = await createResource(testInput);

    // Verify all field values
    expect(result.title).toEqual('React Hooks Cheatsheet');
    expect(result.description).toEqual(testInput.description);
    expect(result.category).toEqual('cheatsheet');
    expect(result.file_url).toEqual(testInput.file_url);
    expect(result.thumbnail_url).toEqual('https://example.com/thumbnail.jpg');
    expect(result.is_pro).toEqual(false);
    expect(result.download_count).toEqual(0);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should create a pro resource with nullable thumbnail', async () => {
    const proInput: CreateResourceInput = {
      title: 'Advanced NodeJS Template',
      description: 'Enterprise-grade NodeJS starter template',
      category: 'template',
      file_url: 'https://example.com/nodejs-template.zip',
      thumbnail_url: null,
      is_pro: true
    };

    const result = await createResource(proInput);

    expect(result.title).toEqual('Advanced NodeJS Template');
    expect(result.category).toEqual('template');
    expect(result.thumbnail_url).toBeNull();
    expect(result.is_pro).toEqual(true);
    expect(result.download_count).toEqual(0);
  });

  it('should create resource with default values when optional fields omitted', async () => {
    const minimalInput: CreateResourceInput = {
      title: 'Basic Notes',
      description: 'Simple programming notes',
      category: 'notes',
      file_url: 'https://example.com/notes.pdf'
      // thumbnail_url and is_pro omitted
    };

    const result = await createResource(minimalInput);

    expect(result.title).toEqual('Basic Notes');
    expect(result.category).toEqual('notes');
    expect(result.thumbnail_url).toBeNull();
    expect(result.is_pro).toEqual(false); // Default value
    expect(result.download_count).toEqual(0);
  });

  it('should save resource to database', async () => {
    const result = await createResource(testInput);

    // Query database to verify persistence
    const resources = await db.select()
      .from(resourcesTable)
      .where(eq(resourcesTable.id, result.id))
      .execute();

    expect(resources).toHaveLength(1);
    const savedResource = resources[0];
    
    expect(savedResource.title).toEqual('React Hooks Cheatsheet');
    expect(savedResource.description).toEqual(testInput.description);
    expect(savedResource.category).toEqual('cheatsheet');
    expect(savedResource.file_url).toEqual(testInput.file_url);
    expect(savedResource.thumbnail_url).toEqual('https://example.com/thumbnail.jpg');
    expect(savedResource.is_pro).toEqual(false);
    expect(savedResource.download_count).toEqual(0);
    expect(savedResource.created_at).toBeInstanceOf(Date);
    expect(savedResource.updated_at).toBeInstanceOf(Date);
  });

  it('should handle all resource categories', async () => {
    const categories = ['cheatsheet', 'notes', 'reference', 'template'] as const;
    
    for (const category of categories) {
      const categoryInput: CreateResourceInput = {
        title: `Test ${category}`,
        description: `A ${category} for testing`,
        category: category,
        file_url: `https://example.com/${category}.pdf`
      };

      const result = await createResource(categoryInput);
      
      expect(result.category).toEqual(category);
      expect(result.title).toEqual(`Test ${category}`);
    }
  });
});
