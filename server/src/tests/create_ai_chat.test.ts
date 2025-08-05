
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { aiChatsTable, usersTable } from '../db/schema';
import { type CreateAiChatInput } from '../schema';
import { createAiChat } from '../handlers/create_ai_chat';
import { eq } from 'drizzle-orm';

describe('createAiChat', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  let testUserId: number;

  beforeEach(async () => {
    // Create test user
    const userResult = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        first_name: 'Test',
        last_name: 'User'
      })
      .returning()
      .execute();
    
    testUserId = userResult[0].id;
  });

  const testInput: CreateAiChatInput = {
    user_id: 0, // Will be set in each test
    session_id: 'test-session-123',
    message: 'How do I create a React component?',
    context_type: 'tutorial',
    context_id: 1
  };

  it('should create an AI chat record', async () => {
    const input = { ...testInput, user_id: testUserId };
    const result = await createAiChat(input);

    expect(result.id).toBeDefined();
    expect(result.user_id).toEqual(testUserId);
    expect(result.session_id).toEqual('test-session-123');
    expect(result.message).toEqual('How do I create a React component?');
    expect(result.response).toContain('AI response to:');
    expect(result.context_type).toEqual('tutorial');
    expect(result.context_id).toEqual(1);
    expect(result.created_at).toBeInstanceOf(Date);
  });

  it('should save AI chat to database', async () => {
    const input = { ...testInput, user_id: testUserId };
    const result = await createAiChat(input);

    const chats = await db.select()
      .from(aiChatsTable)
      .where(eq(aiChatsTable.id, result.id))
      .execute();

    expect(chats).toHaveLength(1);
    expect(chats[0].user_id).toEqual(testUserId);
    expect(chats[0].session_id).toEqual('test-session-123');
    expect(chats[0].message).toEqual('How do I create a React component?');
    expect(chats[0].response).toContain('AI response to:');
    expect(chats[0].context_type).toEqual('tutorial');
    expect(chats[0].context_id).toEqual(1);
    expect(chats[0].created_at).toBeInstanceOf(Date);
  });

  it('should handle chat without context', async () => {
    const input: CreateAiChatInput = {
      user_id: testUserId,
      session_id: 'general-session',
      message: 'What is JavaScript?'
    };

    const result = await createAiChat(input);

    expect(result.user_id).toEqual(testUserId);
    expect(result.session_id).toEqual('general-session');
    expect(result.message).toEqual('What is JavaScript?');
    expect(result.context_type).toBeNull();
    expect(result.context_id).toBeNull();
  });

  it('should throw error for non-existent user', async () => {
    const input = { ...testInput, user_id: 99999 };

    expect(createAiChat(input)).rejects.toThrow(/user.*not found/i);
  });

  it('should handle different context types', async () => {
    const projectInput = {
      ...testInput,
      user_id: testUserId,
      context_type: 'project' as const,
      context_id: 5,
      message: 'Help with this project'
    };

    const result = await createAiChat(projectInput);

    expect(result.context_type).toEqual('project');
    expect(result.context_id).toEqual(5);
    expect(result.message).toEqual('Help with this project');
  });

  it('should generate different responses for different messages', async () => {
    const input1 = { ...testInput, user_id: testUserId, message: 'Question 1' };
    const input2 = { ...testInput, user_id: testUserId, message: 'Question 2' };

    const result1 = await createAiChat(input1);
    const result2 = await createAiChat(input2);

    expect(result1.response).toContain('Question 1');
    expect(result2.response).toContain('Question 2');
    expect(result1.response).not.toEqual(result2.response);
  });
});
