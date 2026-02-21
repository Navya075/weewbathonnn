
"use client";

import { useState, useMemo, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { PostCard } from '@/components/dashboard/PostCard';
import { PostCreationDialog } from '@/components/dashboard/PostCreationDialog';
import { LearnCard } from '@/components/learn/LearnCard';
import { DeadlineMonitor } from '@/components/dashboard/DeadlineMonitor';
import { 
  LayoutGrid, 
  Code, 
  Users,
  Search,
  BookOpen,
  Globe,
  Loader2
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { addDays } from 'date-fns';
import { MOCK_PROJECTS, MOCK_SESSIONS } from '@/lib/mock-data';

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('All Feed');
  const [searchQuery, setSearchQuery] = useState('');
  const [joinedIds, setJoinedIds] = useState<string[]>(['p1', 'p3']);
  const [projects, setProjects] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const now = new Date();
    setProjects(MOCK_PROJECTS.map(p => ({
      ...p,
      dueDate: addDays(now, p.daysOffset || 0).toISOString()
    })));
    setSessions(MOCK_SESSIONS.map(s => ({
      ...s,
      scheduledAt: new Date(now.getTime() + (s.msOffset || 0)).toISOString()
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
        project.tags.some((tag: string) => tag.toLowerCase().includes(searchQuery.toLowerCase()));

      return matchesSearch;
    });
  }, [projects, activeTab, searchQuery, joinedIds]);

  const filteredSessions = useMemo(() => {
    if (activeTab !== 'Learn') return [];
    return sessions.filter(s => 
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.instructor.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [sessions, activeTab, searchQuery]);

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

  return (
    <div className="min-h-screen bg-background pt-16">
      <Navbar isDashboard />
      
      {!mounted ? (
        <div className="flex items-center justify-center h-[70vh]">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      ) : (
        <>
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
              {activeTab !== 'Learn' && filteredProjects.length === 0 && (
                <div className="text-center py-20 bg-white/50 rounded-[3rem] border border-dashed">
                  <p className="text-muted-foreground font-bold">No projects matching your search.</p>
                </div>
              )}
            </div>
          </main>
        </>
      )}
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
