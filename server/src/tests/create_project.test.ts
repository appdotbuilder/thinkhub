
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { projectsTable } from '../db/schema';
import { type CreateProjectInput } from '../schema';
import { createProject } from '../handlers/create_project';
import { eq } from 'drizzle-orm';

// Test input with all required fields
const testInput: CreateProjectInput = {
  title: 'Test Project',
  slug: 'test-project',
  description: 'A test project for unit testing',
  tech_stack: ['React', 'TypeScript', 'Node.js'],
  difficulty: 'intermediate',
  preview_image_url: 'https://example.com/preview.jpg',
  demo_url: 'https://example.com/demo',
  github_url: 'https://github.com/test/project',
  guide_pdf_url: 'https://example.com/guide.pdf',
  is_pro: true
};

describe('createProject', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should create a project with all fields', async () => {
    const result = await createProject(testInput);

    // Validate all fields
    expect(result.title).toEqual('Test Project');
    expect(result.slug).toEqual('test-project');
    expect(result.description).toEqual(testInput.description);
    expect(result.tech_stack).toEqual(['React', 'TypeScript', 'Node.js']);
    expect(result.difficulty).toEqual('intermediate');
    expect(result.preview_image_url).toEqual('https://example.com/preview.jpg');
    expect(result.demo_url).toEqual('https://example.com/demo');
    expect(result.github_url).toEqual('https://github.com/test/project');
    expect(result.guide_pdf_url).toEqual('https://example.com/guide.pdf');
    expect(result.is_pro).toEqual(true);
    expect(result.download_count).toEqual(0);
    expect(result.id).toBeDefined();
    expect(result.created_at).toBeInstanceOf(Date);
    expect(result.updated_at).toBeInstanceOf(Date);
  });

  it('should create a project with minimal required fields', async () => {
    const minimalInput: CreateProjectInput = {
      title: 'Minimal Project',
      slug: 'minimal-project',
      description: 'A minimal test project',
      tech_stack: ['JavaScript'],
      difficulty: 'beginner'
    };

    const result = await createProject(minimalInput);

    expect(result.title).toEqual('Minimal Project');
    expect(result.slug).toEqual('minimal-project');
    expect(result.tech_stack).toEqual(['JavaScript']);
    expect(result.difficulty).toEqual('beginner');
    expect(result.preview_image_url).toBeNull();
    expect(result.demo_url).toBeNull();
    expect(result.github_url).toBeNull();
    expect(result.guide_pdf_url).toBeNull();
    expect(result.is_pro).toEqual(false);
    expect(result.download_count).toEqual(0);
  });

  it('should save project to database', async () => {
    const result = await createProject(testInput);

    // Query database to verify data was saved
    const projects = await db.select()
      .from(projectsTable)
      .where(eq(projectsTable.id, result.id))
      .execute();

    expect(projects).toHaveLength(1);
    const project = projects[0];
    expect(project.title).toEqual('Test Project');
    expect(project.slug).toEqual('test-project');
    expect(project.description).toEqual(testInput.description);
    expect(project.tech_stack).toEqual(['React', 'TypeScript', 'Node.js']);
    expect(project.difficulty).toEqual('intermediate');
    expect(project.is_pro).toEqual(true);
    expect(project.download_count).toEqual(0);
    expect(project.created_at).toBeInstanceOf(Date);
    expect(project.updated_at).toBeInstanceOf(Date);
  });

  it('should handle array tech_stack correctly', async () => {
    const arrayInput: CreateProjectInput = {
      title: 'Array Test Project',
      slug: 'array-test-project',
      description: 'Testing array handling',
      tech_stack: ['Vue.js', 'Python', 'PostgreSQL', 'Docker'],
      difficulty: 'advanced'
    };

    const result = await createProject(arrayInput);

    expect(result.tech_stack).toEqual(['Vue.js', 'Python', 'PostgreSQL', 'Docker']);
    expect(Array.isArray(result.tech_stack)).toBe(true);
    expect(result.tech_stack).toHaveLength(4);

    // Verify in database
    const projects = await db.select()
      .from(projectsTable)
      .where(eq(projectsTable.id, result.id))
      .execute();

    expect(projects[0].tech_stack).toEqual(['Vue.js', 'Python', 'PostgreSQL', 'Docker']);
  });
});
