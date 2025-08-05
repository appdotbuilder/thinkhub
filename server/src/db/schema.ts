
import { 
  serial, 
  text, 
  pgTable, 
  timestamp, 
  integer, 
  boolean, 
  pgEnum,
  varchar,
  jsonb,
  decimal
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Enums
export const subscriptionTierEnum = pgEnum('subscription_tier', ['free', 'pro']);
export const stackEnum = pgEnum('stack', ['react', 'python', 'ai', 'nodejs', 'nextjs', 'backend', 'frontend', 'fullstack']);
export const difficultyEnum = pgEnum('difficulty', ['beginner', 'intermediate', 'advanced']);
export const resourceCategoryEnum = pgEnum('resource_category', ['cheatsheet', 'notes', 'reference', 'template']);
export const roadmapCategoryEnum = pgEnum('roadmap_category', ['frontend', 'backend', 'devops', 'ai_ml', 'mobile', 'fullstack']);
export const challengeTypeEnum = pgEnum('challenge_type', ['tutorial', 'quiz', 'project', 'code']);
export const contextTypeEnum = pgEnum('context_type', ['general', 'tutorial', 'project', 'roadmap']);
export const contentTypeEnum = pgEnum('content_type', ['tutorial', 'project', 'roadmap']);
export const subscriptionPlanEnum = pgEnum('subscription_plan', ['monthly', 'yearly']);
export const subscriptionStatusEnum = pgEnum('subscription_status', ['active', 'cancelled', 'expired']);

// Users table
export const usersTable = pgTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password_hash: text('password_hash').notNull(),
  first_name: varchar('first_name', { length: 100 }).notNull(),
  last_name: varchar('last_name', { length: 100 }),
  avatar_url: text('avatar_url'),
  subscription_tier: subscriptionTierEnum('subscription_tier').notNull().default('free'),
  subscription_expires_at: timestamp('subscription_expires_at'),
  razorpay_customer_id: varchar('razorpay_customer_id', { length: 100 }),
  total_points: integer('total_points').notNull().default(0),
  ai_queries_today: integer('ai_queries_today').notNull().default(0),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Tutorials table
export const tutorialsTable = pgTable('tutorials', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  description: text('description').notNull(),
  content: text('content').notNull(), // MDX content
  stack: stackEnum('stack').notNull(),
  difficulty: difficultyEnum('difficulty').notNull(),
  estimated_time: integer('estimated_time').notNull(), // minutes
  thumbnail_url: text('thumbnail_url'),
  is_pro: boolean('is_pro').notNull().default(false),
  likes_count: integer('likes_count').notNull().default(0),
  views_count: integer('views_count').notNull().default(0),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Projects table
export const projectsTable = pgTable('projects', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  description: text('description').notNull(),
  tech_stack: jsonb('tech_stack').notNull(), // Array of strings
  difficulty: difficultyEnum('difficulty').notNull(),
  preview_image_url: text('preview_image_url'),
  demo_url: text('demo_url'),
  github_url: text('github_url'),
  guide_pdf_url: text('guide_pdf_url'),
  is_pro: boolean('is_pro').notNull().default(false),
  download_count: integer('download_count').notNull().default(0),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Resources table
export const resourcesTable = pgTable('resources', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  category: resourceCategoryEnum('category').notNull(),
  file_url: text('file_url').notNull(),
  thumbnail_url: text('thumbnail_url'),
  is_pro: boolean('is_pro').notNull().default(false),
  download_count: integer('download_count').notNull().default(0),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Roadmaps table
export const roadmapsTable = pgTable('roadmaps', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  description: text('description').notNull(),
  category: roadmapCategoryEnum('category').notNull(),
  nodes_data: jsonb('nodes_data').notNull(), // JSON data for roadmap nodes
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Challenges table
export const challengesTable = pgTable('challenges', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  type: challengeTypeEnum('type').notNull(),
  points: integer('points').notNull(),
  start_date: timestamp('start_date').notNull(),
  end_date: timestamp('end_date').notNull(),
  is_active: boolean('is_active').notNull().default(true),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// AI Chat table
export const aiChatsTable = pgTable('ai_chats', {
  id: serial('id').primaryKey(),
  user_id: integer('user_id').notNull(),
  session_id: varchar('session_id', { length: 100 }).notNull(),
  message: text('message').notNull(),
  response: text('response').notNull(),
  context_type: contextTypeEnum('context_type'),
  context_id: integer('context_id'),
  created_at: timestamp('created_at').defaultNow().notNull()
});

// User Progress table
export const userProgressTable = pgTable('user_progress', {
  id: serial('id').primaryKey(),
  user_id: integer('user_id').notNull(),
  content_type: contentTypeEnum('content_type').notNull(),
  content_id: integer('content_id').notNull(),
  progress_data: jsonb('progress_data').notNull(), // Flexible progress tracking
  is_completed: boolean('is_completed').notNull().default(false),
  completed_at: timestamp('completed_at'),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// Subscriptions table
export const subscriptionsTable = pgTable('subscriptions', {
  id: serial('id').primaryKey(),
  user_id: integer('user_id').notNull(),
  razorpay_subscription_id: varchar('razorpay_subscription_id', { length: 100 }).notNull(),
  plan: subscriptionPlanEnum('plan').notNull(),
  status: subscriptionStatusEnum('status').notNull(),
  amount: decimal('amount', { precision: 10, scale: 2 }).notNull(),
  currency: varchar('currency', { length: 3 }).notNull().default('INR'),
  expires_at: timestamp('expires_at').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull()
});

// User Likes table (for tutorials)
export const userLikesTable = pgTable('user_likes', {
  id: serial('id').primaryKey(),
  user_id: integer('user_id').notNull(),
  tutorial_id: integer('tutorial_id').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull()
});

// User Bookmarks table
export const userBookmarksTable = pgTable('user_bookmarks', {
  id: serial('id').primaryKey(),
  user_id: integer('user_id').notNull(),
  content_type: contentTypeEnum('content_type').notNull(),
  content_id: integer('content_id').notNull(),
  created_at: timestamp('created_at').defaultNow().notNull()
});

// Challenge Submissions table
export const challengeSubmissionsTable = pgTable('challenge_submissions', {
  id: serial('id').primaryKey(),
  user_id: integer('user_id').notNull(),
  challenge_id: integer('challenge_id').notNull(),
  submission_data: jsonb('submission_data').notNull(),
  points_earned: integer('points_earned').notNull(),
  submitted_at: timestamp('submitted_at').defaultNow().notNull()
});

// Relations
export const usersRelations = relations(usersTable, ({ many, one }) => ({
  subscriptions: many(subscriptionsTable),
  aiChats: many(aiChatsTable),
  progress: many(userProgressTable),
  likes: many(userLikesTable),
  bookmarks: many(userBookmarksTable),
  challengeSubmissions: many(challengeSubmissionsTable)
}));

export const tutorialsRelations = relations(tutorialsTable, ({ many }) => ({
  likes: many(userLikesTable)
}));

export const aiChatsRelations = relations(aiChatsTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [aiChatsTable.user_id],
    references: [usersTable.id]
  })
}));

export const userProgressRelations = relations(userProgressTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [userProgressTable.user_id],
    references: [usersTable.id]
  })
}));

export const subscriptionsRelations = relations(subscriptionsTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [subscriptionsTable.user_id],
    references: [usersTable.id]
  })
}));

export const userLikesRelations = relations(userLikesTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [userLikesTable.user_id],
    references: [usersTable.id]
  }),
  tutorial: one(tutorialsTable, {
    fields: [userLikesTable.tutorial_id],
    references: [tutorialsTable.id]
  })
}));

export const userBookmarksRelations = relations(userBookmarksTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [userBookmarksTable.user_id],
    references: [usersTable.id]
  })
}));

export const challengeSubmissionsRelations = relations(challengeSubmissionsTable, ({ one }) => ({
  user: one(usersTable, {
    fields: [challengeSubmissionsTable.user_id],
    references: [usersTable.id]
  }),
  challenge: one(challengesTable, {
    fields: [challengeSubmissionsTable.challenge_id],
    references: [challengesTable.id]
  })
}));

// Export all tables for proper query building
export const tables = {
  users: usersTable,
  tutorials: tutorialsTable,
  projects: projectsTable,
  resources: resourcesTable,
  roadmaps: roadmapsTable,
  challenges: challengesTable,
  aiChats: aiChatsTable,
  userProgress: userProgressTable,
  subscriptions: subscriptionsTable,
  userLikes: userLikesTable,
  userBookmarks: userBookmarksTable,
  challengeSubmissions: challengeSubmissionsTable
};
