
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { roadmapsTable } from '../db/schema';
import { type CreateRoadmapInput } from '../schema';
import { createRoadmap } from '../handlers/create_roadmap';
import { eq } from 'drizzle-orm';

// Simple test input
const testInput: CreateRoadmapInput = {
  title: 'Frontend Development Roadmap',
  slug: 'frontend-dev-roadmap',
  description: 'Complete roadmap for frontend development',
  category: 'frontend',
  nodes_data: JSON.stringify([
    { id: 1, title: 'HTML Basics', completed: false },
    { id: 2, title: 'CSS Fundamentals', completed: false },
    { id: 3, title: 'JavaScript Basics', completed: false }
  ])
};

describe('createRoadmap', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a roadmap', async () => {
    const result = await createRoadmap(testInput);

    // Basic field validation
    expect(result.title).toEqual('Frontend Development Roadmap');
    expect(result.slug).toEqual('frontend-dev-roadmap');
    expect(result.description).toEqual(testInput.description);
    expect(result.category).toEqual('frontend');
    expect(result.nodes_data).toEqual(testInput.nodes_data);
    expect(typeof result.nodes_data).toBe('string');
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should save roadmap to database', async () => {
    const result = await createRoadmap(testInput);

    // Query using proper drizzle syntax
    const roadmaps = await db.select()
      .from(roadmapsTable)
      .where(eq(roadmapsTable.id, result.id))
      .execute();

    expect(roadmaps).toHaveLength(1);
    expect(roadmaps[0].title).toEqual('Frontend Development Roadmap');
    expect(roadmaps[0].slug).toEqual('frontend-dev-roadmap');
    expect(roadmaps[0].description).toEqual(testInput.description);
    expect(roadmaps[0].category).toEqual('frontend');
    
    // In database, nodes_data is stored as JSONB (parsed object)
    expect(JSON.stringify(roadmaps[0].nodes_data)).toEqual(testInput.nodes_data);
    expect(roadmaps[0].created_at).toBeInstanceOf(Date);
    expect(roadmaps[0].updated_at).toBeInstanceOf(Date);
  });

  it('should handle complex nodes data structure', async () => {
    const complexInput: CreateRoadmapInput = {
      title: 'AI/ML Learning Path',
      slug: 'ai-ml-path',
      description: 'Comprehensive AI and ML roadmap',
      category: 'ai_ml',
      nodes_data: JSON.stringify({
        phases: [
          {
            id: 'phase1',
            title: 'Foundation',
            nodes: [
              { id: 'math', title: 'Mathematics', dependencies: [] },
              { id: 'python', title: 'Python Programming', dependencies: ['math'] }
            ]
          },
          {
            id: 'phase2',
            title: 'Machine Learning',
            nodes: [
              { id: 'ml-basics', title: 'ML Fundamentals', dependencies: ['python'] },
              { id: 'deep-learning', title: 'Deep Learning', dependencies: ['ml-basics'] }
            ]
          }
        ]
      })
    };

    const result = await createRoadmap(complexInput);

    expect(typeof result.nodes_data).toBe('string');

    // Parse both strings and compare the objects instead of comparing JSON strings
    // (JSON property order can vary after JSONB storage)
    const originalData = JSON.parse(complexInput.nodes_data);
    const resultData = JSON.parse(result.nodes_data);
    
    expect(resultData).toEqual(originalData);
    expect(resultData.phases).toHaveLength(2);
    expect(resultData.phases[0].nodes).toHaveLength(2);
  });

  it('should handle all roadmap categories', async () => {
    const categories = ['frontend', 'backend', 'devops', 'ai_ml', 'mobile', 'fullstack'] as const;

    for (const [index, category] of categories.entries()) {
      const categoryInput: CreateRoadmapInput = {
        title: `${category} Roadmap`,
        slug: `${category}-roadmap-${index}`, // Make slug unique for each category
        description: `Roadmap for ${category} development`,
        category: category,
        nodes_data: JSON.stringify([{ id: 1, title: 'Start Here' }])
      };

      const result = await createRoadmap(categoryInput);
      expect(result.category).toEqual(category);
    }
  });

  it('should enforce unique slug constraint', async () => {
    await createRoadmap(testInput);

    // Try to create another roadmap with the same slug
    const duplicateInput: CreateRoadmapInput = {
      ...testInput,
      title: 'Different Title',
      slug: 'frontend-dev-roadmap' // Same slug as testInput
    };

    await expect(createRoadmap(duplicateInput)).rejects.toThrow(/duplicate key value violates unique constraint/i);
  });
});
