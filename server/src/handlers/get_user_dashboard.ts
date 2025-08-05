
import { db } from '../db';
import { 
  usersTable, 
  userBookmarksTable, 
  userProgressTable, 
  roadmapsTable,
  challengeSubmissionsTable,
  tutorialsTable 
} from '../db/schema';
import { type User } from '../schema';
import { eq, and, count, desc, gt } from 'drizzle-orm';

interface DashboardData {
    user: User;
    savedTutorials: number;
    completedProjects: number;
    totalPoints: number;
    aiQueriesLeft: number;
    challengeRank: number;
    roadmapProgress: Array<{
        roadmapId: number;
        title: string;
        progress: number;
    }>;
}

export async function getUserDashboard(userId: number): Promise<DashboardData> {
  try {
    // Get user data
    const users = await db.select()
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .execute();

    if (users.length === 0) {
      throw new Error('User not found');
    }

    const user = users[0];

    // Get saved tutorials count (bookmarked tutorials)
    const savedTutorialsCount = await db.select({ count: count() })
      .from(userBookmarksTable)
      .where(
        and(
          eq(userBookmarksTable.user_id, userId),
          eq(userBookmarksTable.content_type, 'tutorial')
        )
      )
      .execute();

    // Get completed projects count
    const completedProjectsCount = await db.select({ count: count() })
      .from(userProgressTable)
      .where(
        and(
          eq(userProgressTable.user_id, userId),
          eq(userProgressTable.content_type, 'project'),
          eq(userProgressTable.is_completed, true)
        )
      )
      .execute();

    // Calculate AI queries left based on subscription tier
    const maxQueries = user.subscription_tier === 'pro' ? 50 : 3;
    const aiQueriesLeft = Math.max(0, maxQueries - user.ai_queries_today);

    // Get challenge rank (count users with more points + 1)
    const higherRankedUsers = await db.select({ count: count() })
      .from(usersTable)
      .where(gt(usersTable.total_points, user.total_points))
      .execute();
    
    const challengeRank = higherRankedUsers[0].count + 1;

    // Get roadmap progress
    const roadmapProgressData = await db.select({
      roadmapId: roadmapsTable.id,
      title: roadmapsTable.title,
      progressData: userProgressTable.progress_data
    })
    .from(userProgressTable)
    .innerJoin(roadmapsTable, eq(userProgressTable.content_id, roadmapsTable.id))
    .where(
      and(
        eq(userProgressTable.user_id, userId),
        eq(userProgressTable.content_type, 'roadmap')
      )
    )
    .execute();

    // Process roadmap progress data
    const roadmapProgress = roadmapProgressData.map(item => {
      let progress = 0;
      try {
        // Handle both string and object cases for progress_data
        let progressJson;
        if (typeof item.progressData === 'string') {
          progressJson = JSON.parse(item.progressData);
        } else {
          progressJson = item.progressData;
        }
        progress = progressJson.progress || 0;
      } catch {
        progress = 0;
      }

      return {
        roadmapId: item.roadmapId,
        title: item.title,
        progress: Math.min(100, Math.max(0, progress))
      };
    });

    return {
      user: {
        ...user,
        subscription_expires_at: user.subscription_expires_at || null,
        last_name: user.last_name || null,
        avatar_url: user.avatar_url || null,
        razorpay_customer_id: user.razorpay_customer_id || null
      },
      savedTutorials: savedTutorialsCount[0].count,
      completedProjects: completedProjectsCount[0].count,
      totalPoints: user.total_points,
      aiQueriesLeft,
      challengeRank,
      roadmapProgress
    };
  } catch (error) {
    console.error('Dashboard data fetch failed:', error);
    throw error;
  }
}
