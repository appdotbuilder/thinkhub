
import { db } from '../db';
import { roadmapsTable } from '../db/schema';
import { type Roadmap } from '../schema';

export const getRoadmaps = async (): Promise<Roadmap[]> => {
  try {
    const results = await db.select()
      .from(roadmapsTable)
      .execute();

    return results.map(roadmap => ({
      ...roadmap,
      // Parse the JSON data for nodes_data - it's stored as JSONB
      nodes_data: JSON.stringify(roadmap.nodes_data)
    }));
  } catch (error) {
    console.error('Failed to fetch roadmaps:', error);
    throw error;
  }
};
