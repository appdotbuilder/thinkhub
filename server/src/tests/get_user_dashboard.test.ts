
import { afterEach, beforeEach, describe, expect, it } from 'bun:test';
import { resetDB, createDB } from '../helpers';
import { db } from '../db';
import { 
  usersTable, 
  userBookmarksTable, 
  userProgressTable, 
  roadmapsTable,
  tutorialsTable,
  projectsTable 
} from '../db/schema';
import { getUserDashboard } from '../handlers/get_user_dashboard';

describe('getUserDashboard', () => {
  beforeEach(createDB);
  afterEach(resetDB);

  it('should return dashboard data for user with basic stats', async () => {
    // Create test user
    const users = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        first_name: 'John',
        last_name: 'Doe',
        subscription_tier: 'free',
        total_points: 150,
        ai_queries_today: 2
      })
      .returning()
      .execute();

    const userId = users[0].id;

    const result = await getUserDashboard(userId);

    expect(result.user.id).toBe(userId);
    expect(result.user.email).toBe('test@example.com');
    expect(result.user.first_name).toBe('John');
    expect(result.user.last_name).toBe('Doe');
    expect(result.user.subscription_tier).toBe('free');
    expect(result.user.total_points).toBe(150);
    expect(result.user.ai_queries_today).toBe(2);
    
    // Check default values for new user
    expect(result.savedTutorials).toBe(0);
    expect(result.completedProjects).toBe(0);
    expect(result.totalPoints).toBe(150);
    expect(result.aiQueriesLeft).toBe(1); // 3 - 2 for free tier
    expect(result.challengeRank).toBe(1); // Only user in database
    expect(result.roadmapProgress).toEqual([]);

    expect(result.user.created_at).toBeInstanceOf(Date);
    expect(result.user.updated_at).toBeInstanceOf(Date);
  });

  it('should calculate saved tutorials count correctly', async () => {
    // Create user
    const users = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        first_name: 'John',
        subscription_tier: 'free',
        total_points: 100,
        ai_queries_today: 0
      })
      .returning()
      .execute();

    const userId = users[0].id;

    // Create tutorials for bookmarking
    const tutorials = await db.insert(tutorialsTable)
      .values([
        {
          title: 'Tutorial 1',
          slug: 'tutorial-1',
          description: 'Test tutorial 1',
          content: 'Content 1',
          stack: 'react',
          difficulty: 'beginner',
          estimated_time: 30
        },
        {
          title: 'Tutorial 2',
          slug: 'tutorial-2',
          description: 'Test tutorial 2',
          content: 'Content 2',
          stack: 'python',
          difficulty: 'intermediate',
          estimated_time: 45
        }
      ])
      .returning()
      .execute();

    // Create bookmarks for tutorials
    await db.insert(userBookmarksTable)
      .values([
        {
          user_id: userId,
          content_type: 'tutorial',
          content_id: tutorials[0].id
        },
        {
          user_id: userId,
          content_type: 'tutorial',
          content_id: tutorials[1].id
        }
      ])
      .execute();

    const result = await getUserDashboard(userId);

    expect(result.savedTutorials).toBe(2);
  });

  it('should calculate completed projects count correctly', async () => {
    // Create user
    const users = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        first_name: 'John',
        subscription_tier: 'free',
        total_points: 200,
        ai_queries_today: 1
      })
      .returning()
      .execute();

    const userId = users[0].id;

    // Create projects
    const projects = await db.insert(projectsTable)
      .values([
        {
          title: 'Project 1',
          slug: 'project-1',
          description: 'Test project 1',
          tech_stack: ['react', 'nodejs'],
          difficulty: 'beginner'
        },
        {
          title: 'Project 2',
          slug: 'project-2',
          description: 'Test project 2',
          tech_stack: ['python', 'django'],
          difficulty: 'intermediate'
        }
      ])
      .returning()
      .execute();

    // Create progress records - one completed, one in progress
    await db.insert(userProgressTable)
      .values([
        {
          user_id: userId,
          content_type: 'project',
          content_id: projects[0].id,
          progress_data: { progress: 100 },
          is_completed: true,
          completed_at: new Date()
        },
        {
          user_id: userId,
          content_type: 'project',
          content_id: projects[1].id,
          progress_data: { progress: 50 },
          is_completed: false
        }
      ])
      .execute();

    const result = await getUserDashboard(userId);

    expect(result.completedProjects).toBe(1);
  });

  it('should calculate AI queries left for pro user', async () => {
    // Create pro user
    const users = await db.insert(usersTable)
      .values({
        email: 'pro@example.com',
        password_hash: 'hashed_password',
        first_name: 'Pro',
        subscription_tier: 'pro',
        total_points: 500,
        ai_queries_today: 25
      })
      .returning()
      .execute();

    const result = await getUserDashboard(users[0].id);

    expect(result.aiQueriesLeft).toBe(25); // 50 - 25 for pro tier
  });

  it('should calculate challenge rank correctly', async () => {
    // Create multiple users with different points
    const users = await db.insert(usersTable)
      .values([
        {
          email: 'user1@example.com',
          password_hash: 'hash1',
          first_name: 'User1',
          subscription_tier: 'free',
          total_points: 100,
          ai_queries_today: 0
        },
        {
          email: 'user2@example.com',
          password_hash: 'hash2',
          first_name: 'User2',
          subscription_tier: 'free',
          total_points: 300,
          ai_queries_today: 0
        },
        {
          email: 'user3@example.com',
          password_hash: 'hash3',
          first_name: 'User3',
          subscription_tier: 'pro',
          total_points: 200,
          ai_queries_today: 0
        }
      ])
      .returning()
      .execute();

    // User with 200 points should be rank 2 (one user has more points)
    const result = await getUserDashboard(users[2].id);

    expect(result.challengeRank).toBe(2);
  });

  it('should return roadmap progress data', async () => {
    // Create user
    const users = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        first_name: 'John',
        subscription_tier: 'free',
        total_points: 150,
        ai_queries_today: 0
      })
      .returning()
      .execute();

    const userId = users[0].id;

    // Create roadmap
    const roadmaps = await db.insert(roadmapsTable)
      .values({
        title: 'Frontend Developer',
        slug: 'frontend-developer',
        description: 'Complete frontend roadmap',
        category: 'frontend',
        nodes_data: { nodes: [] }
      })
      .returning()
      .execute();

    // Create progress for roadmap - use JSON object directly
    await db.insert(userProgressTable)
      .values({
        user_id: userId,
        content_type: 'roadmap',
        content_id: roadmaps[0].id,
        progress_data: { progress: 65 },
        is_completed: false
      })
      .execute();

    const result = await getUserDashboard(userId);

    expect(result.roadmapProgress).toHaveLength(1);
    expect(result.roadmapProgress[0].roadmapId).toBe(roadmaps[0].id);
    expect(result.roadmapProgress[0].title).toBe('Frontend Developer');
    expect(result.roadmapProgress[0].progress).toBe(65);
  });

  it('should handle invalid progress data gracefully', async () => {
    // Create user
    const users = await db.insert(usersTable)
      .values({
        email: 'test@example.com',
        password_hash: 'hashed_password',
        first_name: 'John',
        subscription_tier: 'free',
        total_points: 150,
        ai_queries_today: 0
      })
      .returning()
      .execute();

    const userId = users[0].id;

    // Create roadmap
    const roadmaps = await db.insert(roadmapsTable)
      .values({
        title: 'Backend Developer',
        slug: 'backend-developer',
        description: 'Complete backend roadmap',
        category: 'backend',
        nodes_data: { nodes: [] }
      })
      .returning()
      .execute();

    // Create progress with object that doesn't have progress field
    await db.insert(userProgressTable)
      .values({
        user_id: userId,
        content_type: 'roadmap',
        content_id: roadmaps[0].id,
        progress_data: { other_field: 'value' },
        is_completed: false
      })
      .execute();

    const result = await getUserDashboard(userId);

    expect(result.roadmapProgress).toHaveLength(1);
    expect(result.roadmapProgress[0].progress).toBe(0); // Should default to 0
  });

  it('should throw error for non-existent user', async () => {
    expect(getUserDashboard(999)).rejects.toThrow(/User not found/i);
  });
});
