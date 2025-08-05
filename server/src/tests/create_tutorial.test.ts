
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { tutorialsTable } from '../db/schema';
import { type CreateTutorialInput } from '../schema';
import { createTutorial } from '../handlers/create_tutorial';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testInput: CreateTutorialInput = {
  title: 'React Fundamentals',
  slug: 'react-fundamentals',
  description: 'Learn the basics of React development',
  content: '# React Fundamentals\n\nThis tutorial covers React basics...',
  stack: 'react',
  difficulty: 'beginner',
  estimated_time: 120,
  thumbnail_url: 'https://example.com/thumbnail.jpg',
  is_pro: false
};

describe('createTutorial', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a tutorial', async () => {
    const result = await createTutorial(testInput);

    // Basic field validation
    expect(result.title).toEqual('React Fundamentals');
    expect(result.slug).toEqual('react-fundamentals');
    expect(result.description).toEqual(testInput.description);
    expect(result.content).toEqual(testInput.content);
    expect(result.stack).toEqual('react');
    expect(result.difficulty).toEqual('beginner');
    expect(result.estimated_time).toEqual(120);
    expect(result.thumbnail_url).toEqual('https://example.com/thumbnail.jpg');
    expect(result.is_pro).toEqual(false);
    expect(result.likes_count).toEqual(0);
    expect(result.views_count).toEqual(0);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save tutorial to database', async () => {
    const result = await createTutorial(testInput);

    const tutorials = await db.select()
      .from(tutorialsTable)
      .where(eq(tutorialsTable.id, result.id))
      .execute();

    expect(tutorials).toHaveLength(1);
    expect(tutorials[0].title).toEqual('React Fundamentals');
    expect(tutorials[0].slug).toEqual('react-fundamentals');
    expect(tutorials[0].stack).toEqual('react');
    expect(tutorials[0].difficulty).toEqual('beginner');
    expect(tutorials[0].estimated_time).toEqual(120);
    expect(tutorials[0].is_pro).toEqual(false);
    expect(tutorials[0].likes_count).toEqual(0);
    expect(tutorials[0].views_count).toEqual(0);
    expect(tutorials[0].created_at).toBeInstanceOf(Date);
    expect(tutorials[0].updated_at).toBeInstanceOf(Date);
  });

  it('should handle optional fields with defaults', async () => {
    const minimalInput: CreateTutorialInput = {
      title: 'Python Basics',
      slug: 'python-basics',
      description: 'Learn Python programming',
      content: '# Python Basics',
      stack: 'python',
      difficulty: 'intermediate',
      estimated_time: 90
    };

    const result = await createTutorial(minimalInput);

    expect(result.title).toEqual('Python Basics');
    expect(result.thumbnail_url).toBeNull();
    expect(result.is_pro).toEqual(false);
    expect(result.likes_count).toEqual(0);
    expect(result.views_count).toEqual(0);
  });

  it('should handle pro tutorials', async () => {
    const proInput: CreateTutorialInput = {
      ...testInput,
      title: 'Advanced React Patterns',
      slug: 'advanced-react-patterns',
      difficulty: 'advanced',
      is_pro: true
    };

    const result = await createTutorial(proInput);

    expect(result.title).toEqual('Advanced React Patterns');
    expect(result.difficulty).toEqual('advanced');
    expect(result.is_pro).toEqual(true);
  });
});
