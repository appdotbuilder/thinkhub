
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { usersTable, userProgressTable } from '../db/schema';
import { type UpdateProgressInput } from '../schema';
import { updateUserProgress } from '../handlers/update_user_progress';
import { eq, and } from 'drizzle-orm';

describe('updateUserProgress', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  let testUserId: number;

  beforeEach(async () => {
    // Create a test user
    const user = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        first_name: 'Test',
        last_name: 'User'
      })
      .returning()
      .execute();

    testUserId = user[0].id;
  });

  const testInput: UpdateProgressInput = {
    user_id: 0, // Will be set to testUserId in tests
    content_type: 'tutorial',
    content_id: 1,
    progress_data: '{"currentStep": 1, "completedSteps": [0]}',
    is_completed: false
  };

  it('should create new progress record when none exists', async () => {
    const input = { ...testInput, user_id: testUserId };
    const result = await updateUserProgress(input);

    expect(result.user_id).toEqual(testUserId);
    expect(result.content_type).toEqual('tutorial');
    expect(result.content_id).toEqual(1);
    expect(result.progress_data).toEqual('{"currentStep":1,"completedSteps":[0]}');
    expect(typeof result.progress_data).toEqual('string');
    expect(result.is_completed).toEqual(false);
    expect(result.completed_at).toBeNull();
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should update existing progress record', async () => {
    const input = { ...testInput, user_id: testUserId };

    // Create initial progress
    await updateUserProgress(input);

    // Update progress
    const updatedInput = {
      ...input,
      progress_data: '{"currentStep": 2, "completedSteps": [0, 1]}',
      is_completed: true
    };

    const result = await updateUserProgress(updatedInput);

    expect(result.progress_data).toEqual('{"currentStep":2,"completedSteps":[0,1]}');
    expect(typeof result.progress_data).toEqual('string');
    expect(result.is_completed).toEqual(true);
    expect(result.completed_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save progress to database correctly', async () => {
    const input = { ...testInput, user_id: testUserId };
    const result = await updateUserProgress(input);

    const saved = await db.select()
      .from(userProgressTable)
      .where(eq(userProgressTable.id, result.id))
      .execute();

    expect(saved).toHaveLength(1);
    expect(saved[0].user_id).toEqual(testUserId);
    expect(saved[0].content_type).toEqual('tutorial');
    expect(saved[0].content_id).toEqual(1);
    expect(typeof saved[0].progress_data).toEqual('object'); // JSONB returns as object
    expect(saved[0].is_completed).toEqual(false);
  });

  it('should handle completion status correctly', async () => {
    const input = { 
      ...testInput, 
      user_id: testUserId,
      is_completed: true
    };

    const result = await updateUserProgress(input);

    expect(result.is_completed).toEqual(true);
    expect(result.completed_at).toBeInstanceOf(Date);
  });

  it('should update completion status from false to true', async () => {
    const input = { ...testInput, user_id: testUserId, is_completed: false };

    // Create initial progress
    await updateUserProgress(input);

    // Mark as completed
    const completedInput = { ...input, is_completed: true };
    const result = await updateUserProgress(completedInput);

    expect(result.is_completed).toEqual(true);
    expect(result.completed_at).toBeInstanceOf(Date);
  });

  it('should update completion status from true to false', async () => {
    const input = { ...testInput, user_id: testUserId, is_completed: true };

    // Create completed progress
    await updateUserProgress(input);

    // Mark as incomplete
    const incompleteInput = { ...input, is_completed: false };
    const result = await updateUserProgress(incompleteInput);

    expect(result.is_completed).toEqual(false);
    expect(result.completed_at).toBeNull();
  });

  it('should handle different content types', async () => {
    const projectInput = {
      ...testInput,
      user_id: testUserId,
      content_type: 'project' as const,
      content_id: 2
    };

    const result = await updateUserProgress(projectInput);

    expect(result.content_type).toEqual('project');
    expect(result.content_id).toEqual(2);
  });

  it('should maintain separate progress for different content', async () => {
    const tutorialInput = { ...testInput, user_id: testUserId };
    const projectInput = {
      ...testInput,
      user_id: testUserId,
      content_type: 'project' as const,
      content_id: 2
    };

    await updateUserProgress(tutorialInput);
    await updateUserProgress(projectInput);

    const allProgress = await db.select()
      .from(userProgressTable)
      .where(eq(userProgressTable.user_id, testUserId))
      .execute();

    expect(allProgress).toHaveLength(2);
    expect(allProgress.some(p => p.content_type === 'tutorial')).toBe(true);
    expect(allProgress.some(p => p.content_type === 'project')).toBe(true);
  });

  it('should throw error for non-existent user', async () => {
    const input = { ...testInput, user_id: 99999 };

    expect(updateUserProgress(input)).rejects.toThrow(/User with id 99999 not found/i);
  });

  it('should handle valid JSON parsing', async () => {
    const complexProgress = {
      ...testInput,
      user_id: testUserId,
      progress_data: '{"chapters": {"1": {"completed": true, "timeSpent": 120}}, "totalTime": 240}'
    };

    const result = await updateUserProgress(complexProgress);
    
    // Verify the JSON was properly parsed and re-stringified
    const parsed = JSON.parse(result.progress_data);
    expect(parsed.chapters["1"].completed).toBe(true);
    expect(parsed.chapters["1"].timeSpent).toBe(120);
    expect(parsed.totalTime).toBe(240);
  });
});
