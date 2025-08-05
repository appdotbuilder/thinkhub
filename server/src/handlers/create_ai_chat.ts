
import { db } from '../db';
import { aiChatsTable, usersTable } from '../db/schema';
import { type CreateAiChatInput, type AiChat } from '../schema';
import { eq } from 'drizzle-orm';

export const createAiChat = async (input: CreateAiChatInput): Promise<AiChat> => {
  try {
    // Verify user exists
    const user = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, input.user_id))
      .execute();

    if (user.length === 0) {
      throw new Error(`User with id ${input.user_id} not found`);
    }

    // TODO: Integrate with AI service to generate actual response
    // For now, using placeholder response
    const aiResponse = `AI response to: "${input.message}"`;

    // Insert AI chat record
    const result = await db.insert(aiChatsTable)
      .values({
        user_id: input.user_id,
        session_id: input.session_id,
        message: input.message,
        response: aiResponse,
        context_type: input.context_type || null,
        context_id: input.context_id || null
      })
      .returning()
      .execute();

    return result[0];
  } catch (error) {
    console.error('AI chat creation failed:', error);
    throw error;
  }
};
