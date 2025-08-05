
import { type Roadmap } from '../schema';

export async function getRoadmaps(): Promise<Roadmap[]> {
    // This is a placeholder declaration! Real code should be implemented here.
    // The goal of this handler is fetching all roadmaps from database.
    return Promise.resolve([
        {
            id: 1,
            title: 'Frontend Developer Roadmap',
            slug: 'frontend-developer',
            description: 'Complete roadmap to become a frontend developer',
            category: 'frontend' as const,
            nodes_data: JSON.stringify({
                nodes: [
                    { i


: 'html', title: 'HTML Basics', completed: false },
                    { id: 'css', title: 'CSS Fundamentals', completed: false }
                ]
            }),
            created_at: new Date(),
            updated_at: new Date()
        }
    ]);
}
