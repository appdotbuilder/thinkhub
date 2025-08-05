
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { projectsTable } from '../db/schema';
import { type CreateProjectInput, type SearchInput } from '../schema';
import { getProjects } from '../handlers/get_projects';

// Test project data
const testProject1: CreateProjectInput = {
  title: 'E-commerce Dashboard',
  slug: 'ecommerce-dashboard',
  description: 'Full-stack e-commerce admin dashboard',
  tech_stack: ['React', 'Node.js', 'PostgreSQL'],
  difficulty: 'intermediate',
  demo_url: 'https://example.com/demo',
  github_url: 'https://github.com/example/project',
  is_pro: false
};

const testProject2: CreateProjectInput = {
  title: 'AI Chat Application',
  slug: 'ai-chat-app',
  description: 'Real-time chat app with AI integration',
  tech_stack: ['Python', 'FastAPI', 'WebSocket'],
  difficulty: 'advanced',
  is_pro: true
};

const testProject3: CreateProjectInput = {
  title: 'Simple Todo App',
  slug: 'simple-todo',
  description: 'Basic todo application for beginners',
  tech_stack: ['HTML', 'CSS', 'JavaScript'],
  difficulty: 'beginner',
  is_pro: false
};

describe('getProjects', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return empty array when no projects exist', async () => {
    const result = await getProjects();
    expect(result).toEqual([]);
  });

  it('should return all projects when no filters applied', async () => {
    // Create test projects - insert first project first, then second
    await db.insert(projectsTable).values({
      ...testProject1, 
      tech_stack: testProject1.tech_stack
    }).execute();

    // Small delay to ensure different timestamps
    await new Promise(resolve => setTimeout(resolve, 10));

    await db.insert(projectsTable).values({
      ...testProject2, 
      tech_stack: testProject2.tech_stack
    }).execute();

    const result = await getProjects();

    expect(result).toHaveLength(2);
    expect(result[0].title).toEqual('AI Chat Application'); // Most recent first
    expect(result[1].title).toEqual('E-commerce Dashboard');
    expect(result[0].tech_stack).toEqual(['Python', 'FastAPI', 'WebSocket']);
    expect(result[1].tech_stack).toEqual(['React', 'Node.js', 'PostgreSQL']);
  });

  it('should filter projects by search query', async () => {
    await db.insert(projectsTable).values([
      { ...testProject1, tech_stack: testProject1.tech_stack },
      { ...testProject2, tech_stack: testProject2.tech_stack }
    ]).execute();

    const searchInput: SearchInput = {
      query: 'chat'
    };

    const result = await getProjects(searchInput);

    expect(result).toHaveLength(1);
    expect(result[0].title).toEqual('AI Chat Application');
  });

  it('should filter projects by difficulty', async () => {
    await db.insert(projectsTable).values([
      { ...testProject1, tech_stack: testProject1.tech_stack },
      { ...testProject2, tech_stack: testProject2.tech_stack },
      { ...testProject3, tech_stack: testProject3.tech_stack }
    ]).execute();

    const searchInput: SearchInput = {
      difficulty: 'beginner'
    };

    const result = await getProjects(searchInput);

    expect(result).toHaveLength(1);
    expect(result[0].title).toEqual('Simple Todo App');
    expect(result[0].difficulty).toEqual('beginner');
  });

  it('should filter projects by pro status', async () => {
    await db.insert(projectsTable).values([
      { ...testProject1, tech_stack: testProject1.tech_stack },
      { ...testProject2, tech_stack: testProject2.tech_stack }
    ]).execute();

    const searchInput: SearchInput = {
      is_pro: true
    };

    const result = await getProjects(searchInput);

    expect(result).toHaveLength(1);
    expect(result[0].title).toEqual('AI Chat Application');
    expect(result[0].is_pro).toBe(true);
  });

  it('should apply pagination correctly', async () => {
    // Create 3 projects
    await db.insert(projectsTable).values([
      { ...testProject1, tech_stack: testProject1.tech_stack },
      { ...testProject2, tech_stack: testProject2.tech_stack },
      { ...testProject3, tech_stack: testProject3.tech_stack }
    ]).execute();

    const searchInput: SearchInput = {
      page: 1,
      limit: 2
    };

    const result = await getProjects(searchInput);

    expect(result).toHaveLength(2);
    
    // Test second page
    const page2Input: SearchInput = {
      page: 2,
      limit: 2
    };

    const page2Result = await getProjects(page2Input);
    expect(page2Result).toHaveLength(1);
  });

  it('should combine multiple filters', async () => {
    await db.insert(projectsTable).values([
      { ...testProject1, tech_stack: testProject1.tech_stack },
      { ...testProject2, tech_stack: testProject2.tech_stack },
      { ...testProject3, tech_stack: testProject3.tech_stack }
    ]).execute();

    const searchInput: SearchInput = {
      difficulty: 'intermediate',
      is_pro: false,
      query: 'dashboard'
    };

    const result = await getProjects(searchInput);

    expect(result).toHaveLength(1);
    expect(result[0].title).toEqual('E-commerce Dashboard');
    expect(result[0].difficulty).toEqual('intermediate');
    expect(result[0].is_pro).toBe(false);
  });

  it('should handle empty tech_stack gracefully', async () => {
    // Insert with empty array instead of null since tech_stack is not-null
    await db.insert(projectsTable).values({
      ...testProject1,
      tech_stack: [] // Use empty array instead of null
    }).execute();

    const result = await getProjects();

    expect(result).toHaveLength(1);
    expect(result[0].tech_stack).toEqual([]);
  });
});
