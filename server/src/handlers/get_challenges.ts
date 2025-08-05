
import { type Challenge } from '../schema';

export async function getChallenges(): Promise<Challenge[]> {
    // This is a placeholder declaration! Real code should be implemented here.
    // The goal of this handler is fetching active challenges from database.
    return Promise.resolve([
        {
            id: 1,
            title: 'Weekly React Challenge',
            description: 'Build a todo app with React hooks',
            type: 'project' as const,
            points: 100,
            start_date: new Date(),
            end_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
            is_active: true,
            created_at: new Date(),
            updated_at: new Date()
        }
    ]);
}
