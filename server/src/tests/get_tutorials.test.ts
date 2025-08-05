
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { tutorialsTable } from '../db/schema';
import { type CreateTutorialInput, type SearchInput } from '../schema';
import { getTutorials } from '../handlers/get_tutorials';

// Test tutorial data
const testTutorials: CreateTutorialInput[] = [
  {
    title: 'Getting Started with React',
    slug: 'getting-started-react',
    description: 'Learn the basics of React development',
    content: '# React Tutorial\n\nLearn React basics...',
    stack: 'react',
    difficulty: 'beginner',
    estimated_time: 45,
    thumbnail_url: null,
    is_pro: false
  },
  {
    title: 'Advanced Python Techniques',
    slug: 'advanced-python-techniques',
    description: 'Master advanced Python programming concepts',
    content: '# Advanced Python\n\nAdvanced concepts...',
    stack: 'python',
    difficulty: 'advanced',
    estimated_time: 120,
    thumbnail_url: 'https://example.com/python-thumb.jpg',
    is_pro: true
  },
  {
    title: 'AI Fundamentals',
    slug: 'ai-fundamentals',
    description: 'Introduction to artificial intelligence concepts',
    content: '# AI Basics\n\nLearn AI fundamentals...',
    stack: 'ai',
    difficulty: 'intermediate',
    estimated_time: 90,
    thumbnail_url: null,
    is_pro: false
  }
];

describe('getTutorials', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  beforeEach(async () => {
    // Insert test tutorials
    await db.insert(tutorialsTable).values(testTutorials).execute();
  });

  it('should return all tutorials without filters', async () => {
    const result = await getTutorials();

    expect(result).toHaveLength(3);
    expect(result[0].title).toBeDefined();
    expect(result[0].created_at).toBeInstanceOf(Date);
    expect(result[0].updated_at).toBeInstanceOf(Date);
  });

  it('should apply pagination correctly', async () => {
    const input: SearchInput = {
      page: 1,
      limit: 2
    };

    const result = await getTutorials(input);

    expect(result).toHaveLength(2);
  });

  it('should search by query in title', async () => {
    const input: SearchInput = {
      query: 'React'
    };

    const result = await getTutorials(input);

    expect(result).toHaveLength(1);
    expect(result[0].title).toEqual('Getting Started with React');
  });

  it('should search by query in description', async () => {
    const input: SearchInput = {
      query: 'artificial intelligence'
    };

    const result = await getTutorials(input);

    expect(result).toHaveLength(1);
    expect(result[0].title).toEqual('AI Fundamentals');
  });

  it('should filter by difficulty', async () => {
    const input: SearchInput = {
      difficulty: 'beginner'
    };

    const result = await getTutorials(input);

    expect(result).toHaveLength(1);
    expect(result[0].difficulty).toEqual('beginner');
    expect(result[0].title).toEqual('Getting Started with React');
  });

  it('should filter by pro status', async () => {
    const input: SearchInput = {
      is_pro: true
    };

    const result = await getTutorials(input);

    expect(result).toHaveLength(1);
    expect(result[0].is_pro).toBe(true);
    expect(result[0].title).toEqual('Advanced Python Techniques');
  });

  it('should filter by category (stack)', async () => {
    const input: SearchInput = {
      category: 'python'
    };

    const result = await getTutorials(input);

    expect(result).toHaveLength(1);
    expect(result[0].stack).toEqual('python');
    expect(result[0].title).toEqual('Advanced Python Techniques');
  });

  it('should combine multiple filters', async () => {
    const input: SearchInput = {
      difficulty: 'advanced',
      is_pro: true,
      category: 'python'
    };

    const result = await getTutorials(input);

    expect(result).toHaveLength(1);
    expect(result[0].title).toEqual('Advanced Python Techniques');
    expect(result[0].difficulty).toEqual('advanced');
    expect(result[0].is_pro).toBe(true);
    expect(result[0].stack).toEqual('python');
  });

  it('should return empty array when no matches found', async () => {
    const input: SearchInput = {
      query: 'nonexistent tutorial'
    };

    const result = await getTutorials(input);

    expect(result).toHaveLength(0);
  });

  it('should ignore invalid category values', async () => {
    const input: SearchInput = {
      category: 'invalid-category'
    };

    const result = await getTutorials(input);

    // Should return all tutorials since invalid category is ignored
    expect(result).toHaveLength(3);
  });

  it('should order results by created_at desc', async () => {
    const result = await getTutorials();

    expect(result).toHaveLength(3);
    // Verify ordering - newer tutorials should come first
    for (let i = 0; i < result.length - 1; i++) {
      expect(result[i].created_at >= result[i + 1].created_at).toBe(true);
    }
  });

  it('should handle second page pagination', async () => {
    const input: SearchInput = {
      page: 2,
      limit: 2
    };

    const result = await getTutorials(input);

    expect(result).toHaveLength(1); // Only 1 tutorial left on page 2
  });
});
