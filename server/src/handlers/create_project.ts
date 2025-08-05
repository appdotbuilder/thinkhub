
import { db } from '../db';
import { projectsTable } from '../db/schema';
import { type CreateProjectInput, type Project } from '../schema';

export const createProject = async (input: CreateProjectInput): Promise<Project> => {
  try {
    // Insert project record
    const result = await db.insert(projectsTable)
      .values({
        title: input.title,
        slug: input.slug,
        description: input.description,
        tech_stack: input.tech_stack, // JSONB column - no conversion needed
        difficulty: input.difficulty,
        preview_image_url: input.preview_image_url || null,
        demo_url: input.demo_url || null,
        github_url: input.github_url || null,
        guide_pdf_url: input.guide_pdf_url || null,
        is_pro: input.is_pro || false
      })
      .returning()
      .execute();

    // Return the created project
    const project = result[0];
    return {
      ...project,
      tech_stack: project.tech_stack as string[] // Type assertion for JSONB array
    };
  } catch (error) {
    console.error('Project creation failed:', error);
    throw error;
  }
};
