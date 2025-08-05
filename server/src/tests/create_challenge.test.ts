
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { challengesTable } from '../db/schema';
import { type CreateChallengeInput } from '../schema';
import { createChallenge } from '../handlers/create_challenge';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testInput: CreateChallengeInput = {
  title: 'React Hooks Challenge',
  description: 'Learn React hooks by building interactive components',
  type: 'tutorial',
  points: 100,
  start_date: new Date('2024-12-01'),
  end_date: new Date('2024-12-31'),
  is_active: true
};

describe('createChallenge', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a challenge', async () => {
    const result = await createChallenge(testInput);

    // Basic field validation
    expect(result.title).toEqual('React Hooks Challenge');
    expect(result.description).toEqual(testInput.description);
    expect(result.type).toEqual('tutorial');
    expect(result.points).toEqual(100);
    expect(result.start_date).toEqual(testInput.start_date);
    expect(result.end_date).toEqual(testInput.end_date);
    expect(result.is_active).toEqual(true);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save challenge to database', async () => {
    const result = await createChallenge(testInput);

    // Query to verify data was saved
    const challenges = await db.select()
      .from(challengesTable)
      .where(eq(challengesTable.id, result.id))
      .execute();

    expect(challenges).toHaveLength(1);
    expect(challenges[0].title).toEqual('React Hooks Challenge');
    expect(challenges[0].description).toEqual(testInput.description);
    expect(challenges[0].type).toEqual('tutorial');
    expect(challenges[0].points).toEqual(100);
    expect(challenges[0].start_date).toEqual(testInput.start_date);
    expect(challenges[0].end_date).toEqual(testInput.end_date);
    expect(challenges[0].is_active).toEqual(true);
    expect(challenges[0].created_at).toBeInstanceOf(Date);
    expect(challenges[0].updated_at).toBeInstanceOf(Date);
  });

  it('should create challenge with default is_active value', async () => {
    const inputWithoutActive: CreateChallengeInput = {
      title: 'Python Challenge',
      description: 'Learn Python fundamentals',
      type: 'code',
      points: 150,
      start_date: new Date('2024-12-01'),
      end_date: new Date('2024-12-31')
      // is_active not provided - should default to true
    };

    const result = await createChallenge(inputWithoutActive);

    expect(result.is_active).toEqual(true);
    expect(result.title).toEqual('Python Challenge');
    expect(result.type).toEqual('code');
    expect(result.points).toEqual(150);
  });

  it('should handle different challenge types', async () => {
    const quizChallenge: CreateChallengeInput = {
      title: 'JavaScript Quiz',
      description: 'Test your JavaScript knowledge',
      type: 'quiz',
      points: 50,
      start_date: new Date('2024-12-01'),
      end_date: new Date('2024-12-15'),
      is_active: false
    };

    const result = await createChallenge(quizChallenge);

    expect(result.type).toEqual('quiz');
    expect(result.is_active).toEqual(false);
    expect(result.points).toEqual(50);

    // Verify in database
    const challenges = await db.select()
      .from(challengesTable)
      .where(eq(challengesTable.id, result.id))
      .execute();

    expect(challenges[0].type).toEqual('quiz');
    expect(challenges[0].is_active).toEqual(false);
  });
});
