
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { resourcesTable } from '../db/schema';
import { type CreateResourceInput, type SearchInput } from '../schema';
import { getResources } from '../handlers/get_resources';

// Test data
const testResource1: CreateResourceInput = {
  title: 'React Cheat Sheet',
  description: 'Complete React hooks and components reference',
  category: 'cheatsheet',
  file_url: 'https://example.com/files/react-cheatsheet.pdf',
  thumbnail_url: 'https://example.com/thumbnails/react.jpg',
  is_pro: false
};

const testResource2: CreateResourceInput = {
  title: 'Vue.js Notes',
  description: 'Vue.js fundamentals and advanced concepts',
  category: 'notes',
  file_url: 'https://example.com/files/vue-notes.pdf',
  thumbnail_url: null,
  is_pro: true
};

const testResource3: CreateResourceInput = {
  title: 'JavaScript Template',
  description: 'Starter template for JavaScript projects',
  category: 'template',
  file_url: 'https://example.com/files/js-template.zip',
  thumbnail_url: null,
  is_pro: false
};

describe('getResources', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return all resources when no filters applied', async () => {
    // Create test resources one by one to ensure proper ordering
    await db.insert(resourcesTable).values([testResource1]);
    await db.insert(resourcesTable).values([testResource2]);
    await db.insert(resourcesTable).values([testResource3]);

    const result = await getResources();

    expect(result).toHaveLength(3);
    // Resources should be ordered by created_at DESC, so last inserted first
    expect(result[0].title).toEqual('JavaScript Template');
    expect(result[1].title).toEqual('Vue.js Notes');
    expect(result[2].title).toEqual('React Cheat Sheet');
  });

  it('should filter resources by search query', async () => {
    await db.insert(resourcesTable).values([
      testResource1,
      testResource2,
      testResource3
    ]);

    const searchInput: SearchInput = {
      query: 'React'
    };

    const result = await getResources(searchInput);

    expect(result).toHaveLength(1);
    expect(result[0].title).toEqual('React Cheat Sheet');
    expect(result[0].description).toEqual(testResource1.description);
    expect(result[0].category).toEqual('cheatsheet');
    expect(result[0].is_pro).toEqual(false);
  });

  it('should filter resources by category', async () => {
    await db.insert(resourcesTable).values([
      testResource1,
      testResource2,
      testResource3
    ]);

    const searchInput: SearchInput = {
      category: 'notes'
    };

    const result = await getResources(searchInput);

    expect(result).toHaveLength(1);
    expect(result[0].title).toEqual('Vue.js Notes');
    expect(result[0].category).toEqual('notes');
    expect(result[0].is_pro).toEqual(true);
  });

  it('should filter resources by pro status', async () => {
    await db.insert(resourcesTable).values([
      testResource1,
      testResource2,
      testResource3
    ]);

    const searchInput: SearchInput = {
      is_pro: false
    };

    const result = await getResources(searchInput);

    expect(result).toHaveLength(2);
    expect(result.every(resource => resource.is_pro === false)).toBe(true);
  });

  it('should apply multiple filters correctly', async () => {
    await db.insert(resourcesTable).values([
      testResource1,
      testResource2,
      testResource3
    ]);

    const searchInput: SearchInput = {
      query: 'template',
      is_pro: false
    };

    const result = await getResources(searchInput);

    expect(result).toHaveLength(1);
    expect(result[0].title).toEqual('JavaScript Template');
    expect(result[0].is_pro).toEqual(false);
  });

  it('should handle pagination correctly', async () => {
    // Create resources one by one to ensure proper ordering
    await db.insert(resourcesTable).values([testResource1]);
    await db.insert(resourcesTable).values([testResource2]);
    await db.insert(resourcesTable).values([testResource3]);

    // Test first page
    const page1Input: SearchInput = {
      page: 1,
      limit: 2
    };

    const page1Result = await getResources(page1Input);

    expect(page1Result).toHaveLength(2);
    expect(page1Result[0].title).toEqual('JavaScript Template');
    expect(page1Result[1].title).toEqual('Vue.js Notes');

    // Test second page
    const page2Input: SearchInput = {
      page: 2,
      limit: 2
    };

    const page2Result = await getResources(page2Input);

    expect(page2Result).toHaveLength(1);
    expect(page2Result[0].title).toEqual('React Cheat Sheet');
  });

  it('should return empty array when no resources match filters', async () => {
    await db.insert(resourcesTable).values([testResource1]);

    const searchInput: SearchInput = {
      query: 'nonexistent'
    };

    const result = await getResources(searchInput);

    expect(result).toHaveLength(0);
  });

  it('should return resources with all required fields', async () => {
    await db.insert(resourcesTable).values([testResource1]);

    const result = await getResources();

    expect(result).toHaveLength(1);
    const resource = result[0];

    expect(resource.id).toBeDefined();
    expect(resource.title).toEqual('React Cheat Sheet');
    expect(resource.description).toEqual(testResource1.description);
    expect(resource.category).toEqual('cheatsheet');
    expect(resource.file_url).toEqual(testResource1.file_url);
    expect(resource.thumbnail_url).toEqual(testResource1.thumbnail_url || null);
    expect(resource.is_pro).toEqual(false);
    expect(resource.download_count).toEqual(0); // Default value
    expect(resource.created_at).toBeInstanceOf(Date);
    expect(resource.updated_at).toBeInstanceOf(Date);
  });
});
