
import { z } from 'zod';

// User schemas
export const userSchema = z.object({
  id: z.number(),
  email: z.string().email(),
  password_hash: z.string(),
  first_name: z.string(),
  last_name: z.string().nullable(),
  avatar_url: z.string().nullable(),
  subscription_tier: z.enum(['free', 'pro']),
  subscription_expires_at: z.coerce.date().nullable(),
  razorpay_customer_id: z.string().nullable(),
  total_points: z.number().int(),
  ai_queries_today: z.number().int(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type User = z.infer<typeof userSchema>;

export const createUserInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  first_name: z.string(),
  last_name: z.string().nullable().optional()
});

export type CreateUserInput = z.infer<typeof createUserInputSchema>;

export const loginInputSchema = z.object({
  email: z.string().email(),
  password: z.string()
});

export type LoginInput = z.infer<typeof loginInputSchema>;

// Tutorial schemas
export const tutorialSchema = z.object({
  id: z.number(),
  title: z.string(),
  slug: z.string(),
  description: z.string(),
  content: z.string(), // MDX content
  stack: z.enum(['react', 'python', 'ai', 'nodejs', 'nextjs', 'backend', 'frontend', 'fullstack']),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  estimated_time: z.number().int(), // minutes
  thumbnail_url: z.string().nullable(),
  is_pro: z.boolean(),
  likes_count: z.number().int(),
  views_count: z.number().int(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Tutorial = z.infer<typeof tutorialSchema>;

export const createTutorialInputSchema = z.object({
  title: z.string(),
  slug: z.string(),
  description: z.string(),
  content: z.string(),
  stack: z.enum(['react', 'python', 'ai', 'nodejs', 'nextjs', 'backend', 'frontend', 'fullstack']),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  estimated_time: z.number().int().positive(),
  thumbnail_url: z.string().nullable().optional(),
  is_pro: z.boolean().optional()
});

export type CreateTutorialInput = z.infer<typeof createTutorialInputSchema>;

// Project schemas
export const projectSchema = z.object({
  id: z.number(),
  title: z.string(),
  slug: z.string(),
  description: z.string(),
  tech_stack: z.array(z.string()),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  preview_image_url: z.string().nullable(),
  demo_url: z.string().nullable(),
  github_url: z.string().nullable(),
  guide_pdf_url: z.string().nullable(),
  is_pro: z.boolean(),
  download_count: z.number().int(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Project = z.infer<typeof projectSchema>;

export const createProjectInputSchema = z.object({
  title: z.string(),
  slug: z.string(),
  description: z.string(),
  tech_stack: z.array(z.string()),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  preview_image_url: z.string().nullable().optional(),
  demo_url: z.string().nullable().optional(),
  github_url: z.string().nullable().optional(),
  guide_pdf_url: z.string().nullable().optional(),
  is_pro: z.boolean().optional()
});

export type CreateProjectInput = z.infer<typeof createProjectInputSchema>;

// Resource schemas
export const resourceSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string(),
  category: z.enum(['cheatsheet', 'notes', 'reference', 'template']),
  file_url: z.string(),
  thumbnail_url: z.string().nullable(),
  is_pro: z.boolean(),
  download_count: z.number().int(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Resource = z.infer<typeof resourceSchema>;

export const createResourceInputSchema = z.object({
  title: z.string(),
  description: z.string(),
  category: z.enum(['cheatsheet', 'notes', 'reference', 'template']),
  file_url: z.string(),
  thumbnail_url: z.string().nullable().optional(),
  is_pro: z.boolean().optional()
});

export type CreateResourceInput = z.infer<typeof createResourceInputSchema>;

// Roadmap schemas
export const roadmapSchema = z.object({
  id: z.number(),
  title: z.string(),
  slug: z.string(),
  description: z.string(),
  category: z.enum(['frontend', 'backend', 'devops', 'ai_ml', 'mobile', 'fullstack']),
  nodes_data: z.string(), // JSON string of roadmap nodes
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Roadmap = z.infer<typeof roadmapSchema>;

export const createRoadmapInputSchema = z.object({
  title: z.string(),
  slug: z.string(),
  description: z.string(),
  category: z.enum(['frontend', 'backend', 'devops', 'ai_ml', 'mobile', 'fullstack']),
  nodes_data: z.string()
});

export type CreateRoadmapInput = z.infer<typeof createRoadmapInputSchema>;

// Challenge schemas
export const challengeSchema = z.object({
  id: z.number(),
  title: z.string(),
  description: z.string(),
  type: z.enum(['tutorial', 'quiz', 'project', 'code']),
  points: z.number().int(),
  start_date: z.coerce.date(),
  end_date: z.coerce.date(),
  is_active: z.boolean(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Challenge = z.infer<typeof challengeSchema>;

export const createChallengeInputSchema = z.object({
  title: z.string(),
  description: z.string(),
  type: z.enum(['tutorial', 'quiz', 'project', 'code']),
  points: z.number().int().positive(),
  start_date: z.coerce.date(),
  end_date: z.coerce.date(),
  is_active: z.boolean().optional()
});

export type CreateChallengeInput = z.infer<typeof createChallengeInputSchema>;

// AI Chat schemas
export const aiChatSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  session_id: z.string(),
  message: z.string(),
  response: z.string(),
  context_type: z.enum(['general', 'tutorial', 'project', 'roadmap']).nullable(),
  context_id: z.number().nullable(),
  created_at: z.coerce.date()
});

export type AiChat = z.infer<typeof aiChatSchema>;

export const createAiChatInputSchema = z.object({
  user_id: z.number(),
  session_id: z.string(),
  message: z.string(),
  context_type: z.enum(['general', 'tutorial', 'project', 'roadmap']).nullable().optional(),
  context_id: z.number().nullable().optional()
});

export type CreateAiChatInput = z.infer<typeof createAiChatInputSchema>;

// User Progress schemas
export const userProgressSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  content_type: z.enum(['tutorial', 'project', 'roadmap']),
  content_id: z.number(),
  progress_data: z.string(), // JSON string for flexible progress tracking
  is_completed: z.boolean(),
  completed_at: z.coerce.date().nullable(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type UserProgress = z.infer<typeof userProgressSchema>;

export const updateProgressInputSchema = z.object({
  user_id: z.number(),
  content_type: z.enum(['tutorial', 'project', 'roadmap']),
  content_id: z.number(),
  progress_data: z.string(),
  is_completed: z.boolean().optional()
});

export type UpdateProgressInput = z.infer<typeof updateProgressInputSchema>;

// Subscription schemas
export const subscriptionSchema = z.object({
  id: z.number(),
  user_id: z.number(),
  razorpay_subscription_id: z.string(),
  plan: z.enum(['monthly', 'yearly']),
  status: z.enum(['active', 'cancelled', 'expired']),
  amount: z.number(),
  currency: z.string(),
  expires_at: z.coerce.date(),
  created_at: z.coerce.date(),
  updated_at: z.coerce.date()
});

export type Subscription = z.infer<typeof subscriptionSchema>;

export const createSubscriptionInputSchema = z.object({
  user_id: z.number(),
  plan: z.enum(['monthly', 'yearly']),
  razorpay_payment_id: z.string()
});

export type CreateSubscriptionInput = z.infer<typeof createSubscriptionInputSchema>;

// Generic response schemas
export const paginationInputSchema = z.object({
  page: z.number().int().positive().optional(),
  limit: z.number().int().positive().max(100).optional()
});

export type PaginationInput = z.infer<typeof paginationInputSchema>;

export const searchInputSchema = z.object({
  query: z.string().optional(),
  category: z.string().optional(),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).optional(),
  is_pro: z.boolean().optional()
}).merge(paginationInputSchema);

export type SearchInput = z.infer<typeof searchInputSchema>;
