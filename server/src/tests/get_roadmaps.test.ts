
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { roadmapsTable } from '../db/schema';
import { type CreateRoadmapInput } from '../schema';
import { getRoadmaps } from '../handlers/get_roadmaps';

const testRoadmap1: CreateRoadmapInput = {
  title: 'Frontend Developer Roadmap',
  slug: 'frontend-developer',
  description: 'Complete roadmap to become a frontend developer',
  category: 'frontend',
  nodes_data: JSON.stringify({
    nodes: [
      { id: 'html', title: 'HTML Basics', completed: false },
      { id: 'css', title: 'CSS Fundamentals', completed: false }
    ]
  })
};

const testRoadmap2: CreateRoadmapInput = {
  title: 'Backend Developer Roadmap',
  slug: 'backend-developer',
  description: 'Complete roadmap to become a backend developer',
  category: 'backend',
  nodes_data: JSON.stringify({
    nodes: [
      { id: 'nodejs', title: 'Node.js Basics', completed: false },
      { id: 'database', title: 'Database Design', completed: false }
    ]
  })
};

describe('getRoadmaps', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no roadmaps exist', async () => {
    const result = await getRoadmaps();
    
    expect(result).toEqual([]);
  });

  it('should return all roadmaps', async () => {
    // Create test roadmaps
    await db.insert(roadmapsTable)
      .values([
        {
          title: testRoadmap1.title,
          slug: testRoadmap1.slug,
          description: testRoadmap1.description,
          category: testRoadmap1.category,
          nodes_data: JSON.parse(testRoadmap1.nodes_data)
        },
        {
          title: testRoadmap2.title,
          slug: testRoadmap2.slug,
          description: testRoadmap2.description,
          category: testRoadmap2.category,
          nodes_data: JSON.parse(testRoadmap2.nodes_data)
        }
      ])
      .execute();

    const result = await getRoadmaps();

    expect(result).toHaveLength(2);
    
    // Check first roadmap
    const frontendRoadmap = result.find(r => r.slug === 'frontend-developer');
    expect(frontendRoadmap).toBeDefined();
    expect(frontendRoadmap!.title).toEqual('Frontend Developer Roadmap');
    expect(frontendRoadmap!.description).toEqual('Complete roadmap to become a frontend developer');
    expect(frontendRoadmap!.category).toEqual('frontend');
    expect(frontendRoadmap!.id).toBeDefined();
    expect(frontendRoadmap!.created_at).toBeInstanceOf(Date);
    expect(frontendRoadmap!.updated_at).toBeInstanceOf(Date);
    
    // Verify nodes_data is properly serialized JSON string
    expect(typeof frontendRoadmap!.nodes_data).toBe('string');
    const parsedNodes = JSON.parse(frontendRoadmap!.nodes_data);
    expect(parsedNodes.nodes).toHaveLength(2);
    expect(parsedNodes.nodes[0]).toEqual({ id: 'html', title: 'HTML Basics', completed: false });

    // Check second roadmap
    const backendRoadmap = result.find(r => r.slug === 'backend-developer');
    expect(backendRoadmap).toBeDefined();
    expect(backendRoadmap!.title).toEqual('Backend Developer Roadmap');
    expect(backendRoadmap!.category).toEqual('backend');
  });

  it('should handle complex JSON nodes_data correctly', async () => {
    const complexNodesData = {
      nodes: [
        { 
          id: 'section1', 
          title: 'Getting Started',
          completed: false,
          children: [
            { id: 'basics', title: 'Basics', progress: 0.5 },
            { id: 'setup', title: 'Environment Setup', progress: 1.0 }
          ]
        }
      ],
      metadata: {
        version: '1.0',
        totalSteps: 10
      }
    };

    await db.insert(roadmapsTable)
      .values({
        title: 'Complex Roadmap',
        slug: 'complex-roadmap',
        description: 'A roadmap with complex JSON structure',
        category: 'fullstack',
        nodes_data: complexNodesData
      })
      .execute();

    const result = await getRoadmaps();

    expect(result).toHaveLength(1);
    const roadmap = result[0];
    
    expect(typeof roadmap.nodes_data).toBe('string');
    const parsedData = JSON.parse(roadmap.nodes_data);
    expect(parsedData.nodes).toHaveLength(1);
    expect(parsedData.nodes[0].children).toHaveLength(2);
    expect(parsedData.metadata.version).toEqual('1.0');
    expect(parsedData.metadata.totalSteps).toEqual(10);
  });

  it('should return roadmaps with all categories', async () => {
    const roadmaps = [
      { ...testRoadmap1, category: 'frontend' as const },
      { ...testRoadmap2, category: 'backend' as const, slug: 'backend-test' },
      { 
        title: 'DevOps Roadmap',
        slug: 'devops-roadmap',
        description: 'DevOps learning path',
        category: 'devops' as const,
        nodes_data: JSON.stringify({ nodes: [] })
      },
      {
        title: 'AI/ML Roadmap',
        slug: 'ai-ml-roadmap', 
        description: 'AI/ML learning path',
        category: 'ai_ml' as const,
        nodes_data: JSON.stringify({ nodes: [] })
      }
    ];

    await db.insert(roadmapsTable)
      .values(roadmaps.map(r => ({
        ...r,
        nodes_data: JSON.parse(r.nodes_data)
      })))
      .execute();

    const result = await getRoadmaps();

    expect(result).toHaveLength(4);
    
    const categories = result.map(r => r.category);
    expect(categories).toContain('frontend');
    expect(categories).toContain('backend');
    expect(categories).toContain('devops');
    expect(categories).toContain('ai_ml');
  });
});
