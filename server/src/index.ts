
import { initTRPC } from '@trpc/server';
import { createHTTPServer } from '@trpc/server/adapters/standalone';
import 'dotenv/config';
import cors from 'cors';
import superjson from 'superjson';
import { z } from 'zod';

// Import schemas
import { 
  createUserInputSchema,
  loginInputSchema,
  createTutorialInputSchema,
  createProjectInputSchema,
  createResourceInputSchema,
  createRoadmapInputSchema,
  createChallengeInputSchema,
  createAiChatInputSchema,
  updateProgressInputSchema,
  createSubscriptionInputSchema,
  searchInputSchema,
  paginationInputSchema
} from './schema';

// Import handlers
import { createUser } from './handlers/create_user';
import { authenticateUser } from './handlers/authenticate_user';
import { getTutorials } from './handlers/get_tutorials';
import { createTutorial } from './handlers/create_tutorial';
import { getProjects } from './handlers/get_projects';
import { createProject } from './handlers/create_project';
import { getResources } from './handlers/get_resources';
import { createResource } from './handlers/create_resource';
import { getRoadmaps } from './handlers/get_roadmaps';
import { createRoadmap } from './handlers/create_roadmap';
import { getChallenges } from './handlers/get_challenges';
import { createChallenge } from './handlers/create_challenge';
import { createAiChat } from './handlers/create_ai_chat';
import { updateUserProgress } from './handlers/update_user_progress';
import { createSubscription } from './handlers/create_subscription';
import { getUserDashboard } from './handlers/get_user_dashboard';

const t = initTRPC.create({
  transformer: superjson,
});

const publicProcedure = t.procedure;
const router = t.router;

const appRouter = router({
  // Health check
  healthcheck: publicProcedure.query(() => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }),

  // User management
  createUser: publicProcedure
    .input(createUserInputSchema)
    .mutation(({ input }) => createUser(input)),

  authenticateUser: publicProcedure
    .input(loginInputSchema)
    .mutation(({ input }) => authenticateUser(input)),

  getUserDashboard: publicProcedure
    .input(z.object({ userId: z.number() }))
    .query(({ input }) => getUserDashboard(input.userId)),

  // Tutorials
  getTutorials: publicProcedure
    .input(searchInputSchema.optional())
    .query(({ input }) => getTutorials(input)),

  createTutorial: publicProcedure
    .input(createTutorialInputSchema)
    .mutation(({ input }) => createTutorial(input)),

  // Projects
  getProjects: publicProcedure
    .input(searchInputSchema.optional())
    .query(({ input }) => getProjects(input)),

  createProject: publicProcedure
    .input(createProjectInputSchema)
    .mutation(({ input }) => createProject(input)),

  // Resources
  getResources: publicProcedure
    .input(searchInputSchema.optional())
    .query(({ input }) => getResources(input)),

  createResource: publicProcedure
    .input(createResourceInputSchema)
    .mutation(({ input }) => createResource(input)),

  // Roadmaps
  getRoadmaps: publicProcedure
    .query(() => getRoadmaps()),

  createRoadmap: publicProcedure
    .input(createRoadmapInputSchema)
    .mutation(({ input }) => createRoadmap(input)),

  // Challenges
  getChallenges: publicProcedure
    .query(() => getChallenges()),

  createChallenge: publicProcedure
    .input(createChallengeInputSchema)
    .mutation(({ input }) => createChallenge(input)),

  // AI Chat
  createAiChat: publicProcedure
    .input(createAiChatInputSchema)
    .mutation(({ input }) => createAiChat(input)),

  // User Progress
  updateUserProgress: publicProcedure
    .input(updateProgressInputSchema)
    .mutation(({ input }) => updateUserProgress(input)),

  // Subscriptions
  createSubscription: publicProcedure
    .input(createSubscriptionInputSchema)
    .mutation(({ input }) => createSubscription(input)),
});

export type AppRouter = typeof appRouter;

async function start() {
  const port = process.env['SERVER_PORT'] || 2022;
  const server = createHTTPServer({
    middleware: (req, res, next) => {
      cors()(req, res, next);
    },
    router: appRouter,
    createContext() {
      return {};
    },
  });
  server.listen(port);
  console.log(`ThinkHub TRPC server listening at port: ${port}`);
}

start();
