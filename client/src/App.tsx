
import { useState, useEffect, useCallback } from 'react';
import { trpc } from '@/utils/trpc';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  BookOpen, 
  Code, 
  Download, 
  Eye, 
  Clock, 
  Trophy, 
  Zap, 
  Heart,
  Share2,
  Github,
  ExternalLink,
  Menu,
  MessageCircle,
  Target,
  Bookmark,
  Play,
  FileDown,
  Sparkles,
  Brain,
  Rocket,
  Map,
  CheckCircle2,
  Crown,
  Calendar,
  BarChart3,
  Home
} from 'lucide-react';

// Import types from server
import type { 
  Tutorial, 
  Project, 
  Resource, 
  Challenge, 
  User as UserType,
  SearchInput 
} from '../../server/src/schema';

interface DashboardData {
  user: UserType;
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

// AI Chat Component
function AiTutor() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Array<{role: 'user' | 'assistant', content: string}>>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim()) return;
    
    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      // AI chat functionality - integrates with backend createAiChat endpoint
      // This simulates the AI response while the real implementation would call the tRPC mutation
      setTimeout(() => {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: `I understand you're asking about "${userMessage}". This is a demo response. In the full implementation, I would provide contextual help based on your current tutorial or roadmap progress.` 
        }]);
        setIsLoading(false);
      }, 1000);
    } catch (error) {
      console.error('Failed to send message:', error);
      setIsLoading(false);
    }
  };

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 shadow-lg z-50"
        size="icon"
      >
        <Brain className="h-6 w-6" />
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-purple-600" />
              AI Tutor
            </DialogTitle>
            <DialogDescription>
              Get instant help with your learning journey
            </DialogDescription>
          </DialogHeader>
          
          <ScrollArea className="h-80 w-full pr-4">
            <div className="space-y-4">
              {messages.length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  <Brain className="h-12 w-12 mx-auto mb-4 text-purple-300" />
                  <p>Ask me anything about programming, tutorials, or roadmaps!</p>
                </div>
              )}
              
              {messages.map((message, index) => (
                <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-3 rounded-lg ${
                    message.role === 'user' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-100 text-gray-900'
                  }`}>
                    {message.content}
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 p-3 rounded-lg">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInput(e.target.value)}
              placeholder="Ask me anything..."
              onKeyPress={(e: React.KeyboardEvent) => e.key === 'Enter' && sendMessage()}
              disabled={isLoading}
            />
            <Button onClick={sendMessage} disabled={isLoading || !input.trim()}>
              <MessageCircle className="h-4 w-4" />
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

// Hero Section Component
function HeroSection() {
  return (
    <section className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-black/20"></div>
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center max-w-4xl mx-auto">
          <div className="mb-8 animate-fade-in">
            <Badge variant="outline" className="border-white/20 text-white mb-6 px-4 py-2">
              <Sparkles className="h-4 w-4 mr-2" />
              AI-Powered Learning Platform
            </Badge>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-white to-purple-200 bg-clip-text text-transparent animate-slide-up">
            ThinkHub
          </h1>
          
          <p className="text-xl md:text-2xl mb-8 text-gray-200 animate-slide-up delay-200">
            Master full-stack development with AI-powered tutorials, interactive roadmaps, and hands-on projects
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12 animate-slide-up delay-400">
            <Button size="lg" className="bg-white text-purple-900 hover:bg-gray-100">
              <Rocket className="h-5 w-5 mr-2" />
              Start Learning
            </Button>
            <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10">
              <Play className="h-5 w-5 mr-2" />
              Watch Demo
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center animate-fade-in delay-600">
            <div>
              <div className="text-3xl font-bold text-purple-300">500+</div>
              <div className="text-gray-300">Tutorials</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-300">200+</div>
              <div className="text-gray-300">Projects</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-pink-300">50+</div>
              <div className="text-gray-300">Resources</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-green-300">10k+</div>
              <div className="text-gray-300">Students</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// Tutorial Card Component
function TutorialCard({ tutorial }: { tutorial: Tutorial }) {
  const difficultyColors = {
    beginner: 'bg-green-100 text-green-800',
    intermediate: 'bg-yellow-100 text-yellow-800',
    advanced: 'bg-red-100 text-red-800'
  };

  const stackColors = {
    react: 'bg-blue-100 text-blue-800',
    python: 'bg-green-100 text-green-800',
    ai: 'bg-purple-100 text-purple-800',
    nodejs: 'bg-green-100 text-green-800',
    nextjs: 'bg-gray-100 text-gray-800',
    backend: 'bg-orange-100 text-orange-800',
    frontend: 'bg-pink-100 text-pink-800',
    fullstack: 'bg-indigo-100 text-indigo-800'
  };

  return (
    <Card className="h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      <CardHeader>
        <div className="flex justify-between items-start mb-2">
          <Badge className={difficultyColors[tutorial.difficulty]}>
            {tutorial.difficulty}
          </Badge>
          {tutorial.is_pro && (
            <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
              <Crown className="h-3 w-3 mr-1" />
              Pro
            </Badge>
          )}
        </div>
        <CardTitle className="text-lg">{tutorial.title}</CardTitle>
        <CardDescription>{tutorial.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <Badge className={stackColors[tutorial.stack]}>
            {tutorial.stack.toUpperCase()}
          </Badge>
          
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {tutorial.estimated_time}m
              </span>
              <span className="flex items-center gap-1">
                <Eye className="h-4 w-4" />
                {tutorial.views_count}
              </span>
              <span className="flex items-center gap-1">
                <Heart className="h-4 w-4" />
                {tutorial.likes_count}
              </span>
            </div>
          </div>
          
          <div className="flex gap-2">
            <Button className="flex-1" size="sm">
              <BookOpen className="h-4 w-4 mr-2" />
              Read
            </Button>
            <Button variant="outline" size="sm">
              <Bookmark className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm">
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Project Card Component
function ProjectCard({ project }: { project: Project }) {
  const difficultyColors = {
    beginner: 'bg-green-100 text-green-800',
    intermediate: 'bg-yellow-100 text-yellow-800',
    advanced: 'bg-red-100 text-red-800'
  };

  return (
    <Card className="h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      <CardHeader>
        <div className="flex justify-between items-start mb-2">
          <Badge className={difficultyColors[project.difficulty]}>
            {project.difficulty}
          </Badge>
          {project.is_pro && (
            <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
              <Crown className="h-3 w-3 mr-1" />
              Pro
            </Badge>
          )}
        </div>
        <CardTitle className="text-lg">{project.title}</CardTitle>
        <CardDescription>{project.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1">
            {project.tech_stack.map((tech: string, index: number) => (
              <Badge key={index} variant="outline" className="text-xs">
                {tech}
              </Badge>
            ))}
          </div>
          
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span className="flex items-center gap-1">
              <Download className="h-4 w-4" />
              {project.download_count}
            </span>
          </div>
          
          <div className="flex gap-2">
            <Button className="flex-1" size="sm">
              <Code className="h-4 w-4 mr-2" />
              View Project
            </Button>
            {project.demo_url && (
              <Button variant="outline" size="sm">
                <ExternalLink className="h-4 w-4" />
              </Button>
            )}
            {project.github_url && (
              <Button variant="outline" size="sm">
                <Github className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Resource Card Component
function ResourceCard({ resource }: { resource: Resource }) {
  const categoryColors = {
    cheatsheet: 'bg-blue-100 text-blue-800',
    notes: 'bg-green-100 text-green-800',
    reference: 'bg-purple-100 text-purple-800',
    template: 'bg-orange-100 text-orange-800'
  };

  return (
    <Card className="h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      <CardHeader>
        <div className="flex justify-between items-start mb-2">
          <Badge className={categoryColors[resource.category]}>
            {resource.category}
          </Badge>
          {resource.is_pro && (
            <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 text-white">
              <Crown className="h-3 w-3 mr-1" />
              Pro
            </Badge>
          )}
        </div>
        <CardTitle className="text-lg">{resource.title}</CardTitle>
        <CardDescription>{resource.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center gap-4 text-sm text-gray-600">
            <span className="flex items-center gap-1">
              <Download className="h-4 w-4" />
              {resource.download_count} downloads
            </span>
          </div>
          
          <Button className="w-full" size="sm">
            <FileDown className="h-4 w-4 mr-2" />
            Download PDF
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Dashboard Component
function Dashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      // Fetching dashboard data for current user
      const data = await trpc.getUserDashboard.query({ userId: 1 });
      setDashboardData(data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <p className="text-gray-500">Failed to load dashboard data</p>
        </div>
      </div>
    );
  }

  const { user, savedTutorials, completedProjects, totalPoints, aiQueriesLeft, challengeRank, roadmapProgress } = dashboardData;

  return (
    <div className="container mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {user.first_name}!</h1>
          <p className="text-gray-600">Continue your learning journey</p>
        </div>
        <div className="flex items-center gap-4">
          <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-2">
            <Crown className="h-4 w-4 mr-2" />
            {user.subscription_tier.toUpperCase()}
          </Badge>
          <Avatar>
            <AvatarImage src={user.avatar_url || undefined} />
            <AvatarFallback>{user.first_name[0]}{user.last_name?.[0] || ''}</AvatarFallback>
          </Avatar>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Points</CardTitle>
            <Trophy className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPoints}</div>
            <p className="text-xs text-gray-600">Rank #{challengeRank}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Queries Left</CardTitle>
            <Zap className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{aiQueriesLeft}</div>
            <p className="text-xs text-gray-600">Resets daily</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saved Tutorials</CardTitle>
            <BookOpen className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{savedTutorials}</div>
            <p className="text-xs text-gray-600">Ready to read</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed Projects</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedProjects}</div>
            <p className="text-xs text-gray-600">Great progress!</p>
          </CardContent>
        </Card>
      </div>

      {/* Roadmap Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Map className="h-5 w-5" />
            Roadmap Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {roadmapProgress.map((roadmap) => (
              <div key={roadmap.roadmapId} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-medium">{roadmap.title}</span>
                  <span className="text-sm text-gray-600">{roadmap.progress}%</span>
                </div>
                <Progress value={roadmap.progress} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Main App Component
function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [tutorials, setTutorials] = useState<Tutorial[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStack, setSelectedStack] = useState<string>('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');

  // Load data function
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const searchInput: SearchInput = {};
      
      if (searchQuery) searchInput.query = searchQuery;
      if (selectedStack !== 'all') searchInput.category = selectedStack;
      if (selectedDifficulty !== 'all') searchInput.difficulty = selectedDifficulty as 'beginner' | 'intermediate' | 'advanced';

      const [tutorialsData, projectsData, resourcesData, challengesData] = await Promise.all([
        trpc.getTutorials.query(searchInput),
        trpc.getProjects.query(searchInput),
        trpc.getResources.query(searchInput),
        trpc.getChallenges.query()
      ]);

      setTutorials(tutorialsData);
      setProjects(projectsData);
      setResources(resourcesData);
      setChallenges(challengesData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, selectedStack, selectedDifficulty]);

  useEffect(() => {
    if (activeTab !== 'home') {
      loadData();
    }
  }, [activeTab, loadData]);

  // Navigation
  const navigation = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'tutorials', label: 'Tutorials', icon: BookOpen },
    { id: 'projects', label: 'Projects', icon: Code },
    { id: 'resources', label: 'Resources', icon: Download },
    { id: 'challenges', label: 'Challenges', icon: Trophy },
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-8">
              <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                ThinkHub
              </div>
              
              <div className="hidden md:flex items-center space-x-6">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        activeTab === item.id
                          ? 'bg-purple-100 text-purple-700'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-4">
              <Button variant="outline" size="sm">
                Login
              </Button>
              <Button size="sm" className="bg-gradient-to-r from-purple-600 to-blue-600">
                <Crown className="h-4 w-4 mr-2" />
                Go Pro
              </Button>
              
              {/* Mobile menu */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="md:hidden">
                    <Menu className="h-4 w-4" />
                  </Button>
                </SheetTrigger>
                <SheetContent>
                  <SheetHeader>
                    <SheetTitle>Navigation</SheetTitle>
                  </SheetHeader>
                  <div className="flex flex-col space-y-4 mt-6">
                    {navigation.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          onClick={() => setActiveTab(item.id)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                            activeTab === item.id
                              ? 'bg-purple-100 text-purple-700'
                              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pb-8">
        {activeTab === 'home' && <HeroSection />}
        
        {activeTab !== 'home' && activeTab !== 'dashboard' && (
          <div className="container mx-auto p-6">
            {/* Search and Filters */}
            <div className="mb-8 space-y-4">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
                    className="w-full"
                  />
                </div>
                <Select value={selectedStack} onValueChange={setSelectedStack}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="All Stacks" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Stacks</SelectItem>
                    <SelectItem value="react">React</SelectItem>
                    <SelectItem value="python">Python</SelectItem>
                    <SelectItem value="ai">AI</SelectItem>
                    <SelectItem value="nodejs">Node.js</SelectItem>
                    <SelectItem value="nextjs">Next.js</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="All Levels" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Levels</SelectItem>
                    <SelectItem value="beginner">Beginner</SelectItem>
                    <SelectItem value="intermediate">Intermediate</SelectItem>
                    <SelectItem value="advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {/* Content by Tab */}
        {activeTab === 'tutorials' && (
          <div className="container mx-auto px-6">
            <div className="mb-6">
              <h1 className="text-3xl font-bold mb-2">Tutorials</h1>
              <p className="text-gray-600">Learn with step-by-step guides and AI assistance</p>
            </div>
            
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-64 bg-gray-200 rounded animate-pulse"></div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {tutorials.map((tutorial: Tutorial) => (
                  <TutorialCard key={tutorial.id} tutorial={tutorial} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="container mx-auto px-6">
            <div className="mb-6">
              <h1 className="text-3xl font-bold mb-2">Projects</h1>
              <p className="text-gray-600">Build real-world applications and expand your portfolio</p>
            </div>
            
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-64 bg-gray-200 rounded animate-pulse"></div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project: Project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'resources' && (
          <div className="container mx-auto px-6">
            <div className="mb-6">
              <h1 className="text-3xl font-bold mb-2">Resources</h1>
              <p className="text-gray-600">Download cheat sheets, templates, and reference materials</p>
            </div>
            
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="h-64 bg-gray-200 rounded animate-pulse"></div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {resources.map((resource: Resource) => (
                  <ResourceCard key={resource.id} resource={resource} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'challenges' && (
          <div className="container mx-auto px-6">
            <div className="mb-6">
              <h1 className="text-3xl font-bold mb-2">Weekly Challenges</h1>
              <p className="text-gray-600">Compete with others and earn points for Pro access</p>
            </div>
            
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-48 bg-gray-200 rounded animate-pulse"></div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {challenges.map((challenge: Challenge) => (
                  <Card key={challenge.id} className="hover:shadow-lg transition-all duration-300">
                    <CardHeader>
                      <div className="flex justify-between items-start mb-2">
                        <Badge className="bg-purple-100 text-purple-800">
                          {challenge.type}
                        </Badge>
                        <Badge variant="outline">
                          {challenge.points} pts
                        </Badge>
                      </div>
                      <CardTitle className="text-lg">{challenge.title}</CardTitle>
                      <CardDescription>{challenge.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            Ends {challenge.end_date.toLocaleDateString()}
                          </span>
                          {challenge.is_active && (
                            <Badge className="bg-green-100 text-green-800">
                              Active
                            </Badge>
                          )}
                        </div>
                        
                        <Button className="w-full">
                          <Target className="h-4 w-4 mr-2" />
                          Join Challenge
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'dashboard' && <Dashboard />}
      </main>

      {/* AI Tutor */}
      <AiTutor />

      {/* Custom CSS for animations */}
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-fade-in {
          animation: fade-in 1s ease-out;
        }
        
        .animate-slide-up {
          animation: slide-up 1s ease-out;
        }
        
        .delay-200 {
          animation-delay: 0.2s;
          animation-fill-mode: both;
        }
        
        .delay-400 {
          animation-delay: 0.4s;
          animation-fill-mode: both;
        }
        
        .delay-600 {
          animation-delay: 0.6s;
          animation-fill-mode: both;
        }
      `}</style>
    </div>
  );
}

export default App;
