"use client";

import { useState, useMemo, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { PostCard } from '@/components/dashboard/PostCard';
import { PostCreationDialog } from '@/components/dashboard/PostCreationDialog';
import { LearnCard } from '@/components/learn/LearnCard';
import { SessionCreationDialog } from '@/components/learn/SessionCreationDialog';
import { DeadlineMonitor } from '@/components/dashboard/DeadlineMonitor';
import { 
  LayoutGrid, 
  Code, 
  Users,
  CheckCircle2,
  RotateCcw,
  Search,
  BookOpen,
  Filter,
  Globe
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from "@/components/ui/dropdown-menu";
import { addDays } from 'date-fns';

const BASE_PROJECTS = [
  {
    id: 'p1',
    title: 'Blockchain Campus Vote',
    status: 'Active',
    timeLeft: '2 days left',
    summary: 'A decentralized voting system for student government elections using Solidity and React.',
    tags: ['Solidity', 'React', 'Ethers.js'],
    owner: 'Alex Rivers',
    members: 2,
    maxMembers: 4,
    daysOffset: 1, 
    category: 'Technical',
    isVerified: true,
  },
  {
    id: 'p2',
    title: 'Campus Marketing Campaign',
    status: 'Active',
    timeLeft: '5 days left',
    summary: 'Designing a strategic outreach program to increase student engagement for spring events.',
    tags: ['Strategy', 'Social Media', 'Content'],
    owner: 'Sara Chen',
    members: 3,
    maxMembers: 5,
    daysOffset: 5,
    category: 'Non Technical',
    isVerified: false,
  },
  {
    id: 'p3',
    title: 'AI Study Companion',
    status: 'Active',
    timeLeft: '1 week left',
    summary: 'LLM-powered tool to summarize lecture notes and generate custom practice quizzes.',
    tags: ['Python', 'OpenAI', 'Next.js'],
    owner: 'You',
    members: 1,
    maxMembers: 3,
    daysOffset: 7,
    category: 'Technical',
    isVerified: true,
  }
];

const BASE_SESSIONS = [
  {
    id: 's1',
    title: 'Mastering Git & GitHub',
    instructor: 'Alex Rivers',
    topic: 'Version Control',
    description: 'Learn the essentials of branching, merging, and collaboration in a production environment.',
    msOffset: 1800000, 
    attendees: 12,
    meetLink: 'meet.google.com/abc-defg-hij'
  }
];

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('All Feed');
  const [filterVerified, setFilterVerified] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [joinedIds, setJoinedIds] = useState<string[]>(['p1', 'p3']);
  const [projects, setProjects] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const now = new Date();
    setProjects(BASE_PROJECTS.map(p => ({
      ...p,
      dueDate: addDays(now, p.daysOffset).toISOString()
    })));
    setSessions(BASE_SESSIONS.map(s => ({
      ...s,
      scheduledAt: new Date(now.getTime() + s.msOffset).toISOString()
    })));
    setMounted(true);
  }, []);

  const handleJoinProject = (id: string) => {
    setJoinedIds(prev => [...prev, id]);
  };

  const filteredProjects = useMemo(() => {
    return projects.filter(project => {
      if (activeTab === 'Teams') {
        if (!joinedIds.includes(project.id)) return false;
      } else if (activeTab === 'Learn') {
        return false;
      } else if (activeTab === 'Technical' || activeTab === 'Non Technical') {
        if (project.category !== activeTab) return false;
      }

      const matchesSearch = 
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchesSearch) return false;
      if (filterVerified && !project.isVerified) return false;

      return true;
    });
  }, [projects, activeTab, filterVerified, searchQuery, joinedIds]);

  const filteredSessions = useMemo(() => {
    if (activeTab !== 'Learn') return [];
    return sessions.filter(s => 
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.instructor.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [sessions, activeTab, searchQuery]);

  const resetFilters = () => {
    setFilterVerified(false);
    setActiveTab('All Feed');
    setSearchQuery('');
  };

  const handleCreateProject = (newProject: any) => {
    const project = {
      ...newProject,
      id: `p${Date.now()}`,
      owner: 'You',
      members: 1,
      timeLeft: 'Just launched',
      category: newProject.type === 'Hackathon' || newProject.type === 'Research' ? 'Technical' : 'Non Technical'
    };
    setProjects([project, ...projects]);
    setJoinedIds(prev => [...prev, project.id]);
  };

  const userJoinedProjects = useMemo(() => {
    return projects.filter(p => joinedIds.includes(p.id));
  }, [projects, joinedIds]);

  if (!mounted) return <div className="min-h-screen bg-background pt-16" />;

  return (
    <div className="min-h-screen bg-background pt-16">
      <Navbar isDashboard />
      <DeadlineMonitor projects={userJoinedProjects} />
      
      <main className="max-w-6xl mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div className="space-y-1">
            <h1 className="text-4xl font-bold font-headline tracking-tight text-foreground">
              {activeTab === 'Learn' ? 'Expertise Hub' : 'Collaboration Feed'}
            </h1>
            <p className="text-muted-foreground text-lg">
              {activeTab === 'Learn' ? 'Learn from verified educators.' : 'Discover projects or build your squad.'}
            </p>
          </div>
          <PostCreationDialog onCreate={handleCreateProject} />
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            placeholder="Search missions..."
            className="pl-12 h-12 rounded-full shadow-soft"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex gap-2 overflow-x-auto pb-4 mb-10 no-scrollbar">
          {TABS.map(tab => (
            <Button
              key={tab.id}
              variant={activeTab === tab.id ? "default" : "ghost"}
              onClick={() => setActiveTab(tab.id)}
              className="rounded-full h-11 px-6 font-bold gap-2 shrink-0"
            >
              {tab.icon} {tab.label}
            </Button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6">
          {activeTab === 'Learn' ? (
             filteredSessions.map(session => <LearnCard key={session.id} session={session} />)
          ) : (
            filteredProjects.map(project => (
              <PostCard 
                key={project.id} 
                post={project} 
                isJoined={joinedIds.includes(project.id)}
                onJoin={() => handleJoinProject(project.id)}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
}

const TABS = [
  { id: 'All Feed', label: 'All Feed', icon: <LayoutGrid className="w-4 h-4" /> },
  { id: 'Technical', label: 'Technical', icon: <Code className="w-4 h-4" /> },
  { id: 'Non Technical', label: 'Non Technical', icon: <Globe className="w-4 h-4" /> },
  { id: 'Teams', label: 'Teams', icon: <Users className="w-4 h-4" /> },
  { id: 'Learn', label: 'Learn', icon: <BookOpen className="w-4 h-4" /> },
];