
"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { User, LogOut, Settings, Trophy, Bell, CircleAlert, Info, MessageCircle, Loader2 } from 'lucide-react';
import { Logo } from '@/components/Logo';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, initializeFirebase, useCollection } from '@/firebase';
import { doc, getDoc, collection, query, orderBy, limit, updateDoc } from 'firebase/firestore';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

interface NavbarProps {
  isDashboard?: boolean;
}

export function Navbar({ isDashboard = false }: NavbarProps) {
  const router = useRouter();
  const { user } = useUser();
  const [profileData, setProfileData] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (user) {
      const { db } = initializeFirebase();
      getDoc(doc(db, 'users', user.uid)).then((snap) => {
        if (snap.exists()) {
          setProfileData(snap.data());
        }
      });
    }
  }, [user]);

  const notificationsQuery = useMemo(() => {
    if (!user) return null;
    const { db } = initializeFirebase();
    return query(
      collection(db, 'users', user.uid, 'notifications'),
      orderBy('timestamp', 'desc'),
      limit(10)
    );
  }, [user]);

  const { data: notifications } = useCollection<any>(notificationsQuery);

  const unreadCount = useMemo(() => {
    return notifications?.filter(n => !n.read).length || 0;
  }, [notifications]);

  const handleLogout = async () => {
    const { auth } = initializeFirebase();
    await auth.signOut();
    router.push('/');
  };

  const markAsRead = async (notificationId: string) => {
    if (!user) return;
    const { db } = initializeFirebase();
    const notifRef = doc(db, 'users', user.uid, 'notifications', notificationId);
    
    updateDoc(notifRef, { read: true })
      .catch(async () => {
        const permissionError = new FirestorePermissionError({
          path: notifRef.path,
          operation: 'update',
          requestResourceData: { read: true },
        });
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  const getNotifIcon = (type: string) => {
    switch(type) {
      case 'alert': return <CircleAlert className="w-4 h-4 text-destructive" />;
      case 'success': return <Trophy className="w-4 h-4 text-primary" />;
      case 'message': return <MessageCircle className="w-4 h-4 text-blue-500" />;
      default: return <Info className="w-4 h-4 text-muted-foreground" />;
    }
  };

  if (!isDashboard || !user || !mounted) {
    return (
      <nav className="fixed top-0 w-full z-50 glass border-b border-primary/20 h-16 flex items-center px-6 md:px-12 justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Logo className="text-white w-6 h-6" />
          </div>
          <span className="font-headline font-bold text-xl tracking-tighter">CampusConnect</span>
        </Link>
        <div className="flex items-center gap-4">
          <Button variant="ghost" asChild><Link href="/login">Login</Link></Button>
          <Button className="bg-foreground text-background hover:bg-foreground/90 rounded-full px-6 font-bold" asChild>
            <Link href="/signup">Signup</Link>
          </Button>
        </div>
      </nav>
    );
  }

  return (
    <nav className="fixed top-0 w-full z-50 bg-white border-b h-16 flex items-center px-4 md:px-8 justify-between">
      <div className="flex items-center gap-6">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Logo className="text-white w-5 h-5" />
          </div>
          <span className="font-headline font-bold text-lg tracking-tighter hidden md:block">CampusConnect</span>
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-primary/5 rounded-full border border-primary/10">
          <Trophy className="w-4 h-4 text-primary" />
          <span className="text-xs font-bold text-primary uppercase">{profileData?.points || 0} PTS</span>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative h-10 w-10 rounded-full hover:bg-muted">
              <Bell className="w-5 h-5 text-muted-foreground" />
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-4 h-4 bg-destructive text-white text-[10px] font-black rounded-full flex items-center justify-center shadow-lg animate-bounce">
                  {unreadCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 mt-1 shadow-2xl border-muted/20 p-0 rounded-2xl overflow-hidden">
            <div className="p-4 bg-muted/5 border-b">
              <h3 className="font-black text-xs uppercase tracking-widest text-muted-foreground flex items-center justify-between">
                Protocol Alerts
                {unreadCount > 0 && <span className="text-primary">{unreadCount} New</span>}
              </h3>
            </div>
            <ScrollArea className="max-h-[350px]">
              {notifications && notifications.length > 0 ? (
                <div className="divide-y divide-muted/10">
                  {notifications.map((notif: any) => (
                    <Link 
                      key={notif.id} 
                      href={notif.link || '#'} 
                      className={`block p-4 hover:bg-primary/5 transition-colors ${!notif.read ? 'bg-primary/[0.02]' : ''}`}
                      onClick={() => markAsRead(notif.id)}
                    >
                      <div className="flex gap-3">
                        <div className="mt-1 shrink-0">{getNotifIcon(notif.type)}</div>
                        <div className="space-y-1">
                          <p className={`text-sm leading-tight ${!notif.read ? 'font-black' : 'font-medium'}`}>
                            {notif.title}
                          </p>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {notif.message}
                          </p>
                          <p className="text-[10px] text-muted-foreground/60 font-bold uppercase tracking-widest pt-1">
                            {notif.timestamp?.toDate ? format(notif.timestamp.toDate(), 'MMM dd, h:mm a') : 'Recently'}
                          </p>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-muted-foreground space-y-2">
                  <div className="w-10 h-10 bg-muted/20 rounded-full flex items-center justify-center mx-auto">
                    <Bell className="w-5 h-5 opacity-20" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-widest">No Recent Activity</p>
                </div>
              )}
            </ScrollArea>
            <DropdownMenuSeparator />
            <div className="p-2">
              <Button variant="ghost" className="w-full h-9 rounded-xl text-xs font-bold text-muted-foreground hover:text-primary">
                View All Notifications
              </Button>
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="p-1 rounded-full flex items-center gap-2 hover:bg-muted">
              <Avatar className="w-8 h-8 border shadow-sm">
                <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
                  {profileData?.fullName?.[0] || 'U'}
                </AvatarFallback>
              </Avatar>
              <span className="hidden md:block text-sm font-bold text-foreground pr-2">{profileData?.fullName || 'User'}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 mt-1 shadow-xl border-muted/20">
            <DropdownMenuLabel className="font-headline">My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild><Link href="/profile" className="flex items-center gap-2"><User className="w-4 h-4" /> View Profile</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link href="/leaderboard" className="flex items-center gap-2"><Trophy className="w-4 h-4" /> Top Ranking</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link href="/settings" className="flex items-center gap-2"><Settings className="w-4 h-4" /> Settings</Link></DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout} className="text-red-500 focus:text-red-500 cursor-pointer">
              <LogOut className="w-4 h-4" /> Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}
