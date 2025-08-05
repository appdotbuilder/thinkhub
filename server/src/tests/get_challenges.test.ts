
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { challengesTable } from '../db/schema';
import { type CreateChallengeInput } from '../schema';
import { getChallenges } from '../handlers/get_challenges';

// Test challenge data
const activeChallenge: CreateChallengeInput & { is_active: boolean } = {
  title: 'React Hook Challenge',
  description: 'Build a todo app using React hooks',
  type: 'project',
  points: 150,
  start_date: new Date(),
  end_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
  is_active: true
};

const inactiveChallenge: CreateChallengeInput & { is_active: boolean } = {
  title: 'Python Algorithm Challenge',
  description: 'Solve sorting algorithms in Python',
  type: 'code',
  points: 100,
  start_date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000), // 14 days ago
  end_date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // 7 days ago
  is_active: false
};

describe('getChallenges', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return active challenges only', async () => {
    // Create both active and inactive challenges
    await db.insert(challengesTable)
      .values([activeChallenge, inactiveChallenge])
      .execute();

    const result = await getChallenges();

    expect(result).toHaveLength(1);
    expect(result[0].title).toEqual('React Hook Challenge');
    expect(result[0].description).toEqual(activeChallenge.description);
    expect(result[0].type).toEqual('project');
    expect(result[0].points).toEqual(150);
    expect(result[0].is_active).toBe(true);
    expect(result[0].id).toBeDefined();
    expect(result[0].created_at).toBeInstanceOf(Date);
    expect(result[0].updated_at).toBeInstanceOf(Date);
  });

  it('should return empty array when no active challenges exist', async () => {
    // Create only inactive challenge
    await db.insert(challengesTable)
      .values([inactiveChallenge])
      .execute();

    const result = await getChallenges();

    expect(result).toHaveLength(0);
  });

  it('should return multiple active challenges', async () => {
    const secondActiveChallenge: CreateChallengeInput & { is_active: boolean } = {
      title: 'JavaScript Quiz Challenge',
      description: 'Test your JavaScript knowledge',
      type: 'quiz',
      points: 75,
      start_date: new Date(),
      end_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
      is_active: true
    };

    // Create multiple active challenges
    await db.insert(challengesTable)
      .values([activeChallenge, secondActiveChallenge, inactiveChallenge])
      .execute();

    const result = await getChallenges();

    expect(result).toHaveLength(2);
    
    // Verify both active challenges are returned
    const titles = result.map(challenge => challenge.title);
    expect(titles).toContain('React Hook Challenge');
    expect(titles).toContain('JavaScript Quiz Challenge');
    
    // Verify all returned challenges are active
    result.forEach(challenge => {
      expect(challenge.is_active).toBe(true);
    });
  });

  it('should return empty array when no challenges exist', async () => {
    const result = await getChallenges();

    expect(result).toHaveLength(0);
  });
});
