
import { db } from '../db';
import { roadmapsTable } from '../db/schema';
import { type CreateRoadmapInput, type Roadmap } from '../schema';

export const createRoadmap = async (input: CreateRoadmapInput): Promise<Roadmap> => {
  try {
    // Parse the JSON string to store as JSONB
    const nodesData = JSON.parse(input.nodes_data);
    
    // Insert roadmap record
    const result = await db.insert(roadmapsTable)
      .values({
        title: input.title,
        slug: input.slug,
        description: input.description,
        category: input.category,
        nodes_data: nodesData // Store as parsed JSON for JSONB
      })
      .returning()
      .execute();

    // Return the created roadmap with nodes_data as JSON string
    const roadmap = result[0];
    return {
      ...roadmap,
      nodes_data: JSON.stringify(roadmap.nodes_data) // Convert back to string for schema compliance
    };
  } catch (error) {
    console.error('Roadmap creation failed:', error);
    throw error;
  }
};
