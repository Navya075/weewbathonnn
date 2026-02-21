
"use client";

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { 
  Star, 
  Award, 
  Mail, 
  GraduationCap,
  MapPin,
  Calendar,
  Trophy,
  Copy,
  Check,
  Link as LinkIcon,
  Camera,
  ImageIcon,
  X,
  MessageSquare,
  Quote,
  Verified,
  BookOpen,
  Loader2
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useUser, initializeFirebase } from '@/firebase';
import { doc, getDoc } from 'firebase/firestore';

const MOCK_FEEDBACK = [
  {
    id: 'f1',
    reviewer: 'Sara Chen',
    role: 'Backend Lead',
    comment: 'Incredibly reliable teammate. John solved a critical state management bug in our React app just hours before the hackathon deadline. A pleasure to work with!',
    rating: 5,
    date: 'Oct 2024',
    avatar: 'https://picsum.photos/seed/sara/100/100'
  },
  {
    id: 'f2',
    reviewer: 'Alex Rivers',
    role: 'Product Manager',
    comment: 'Great communicator. He bridges the gap between technical complexity and business requirements perfectly. Highly recommended for any fast-paced startup project.',
    rating: 4,
    date: 'Sep 2024',
    avatar: 'https://picsum.photos/seed/alex/100/100'
  }
];

export default function ProfilePage() {
  const { user, loading: authLoading } = useUser();
  const [userData, setUserData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [bannerImage, setBannerImage] = useState<string | null>(null);
  
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  const defaultBanner = PlaceHolderImages.find(img => img.id === 'default-banner')?.imageUrl;

  useEffect(() => {
    setMounted(true);
    if (authLoading) return;

    const fetchProfile = async () => {
      if (user) {
        const { db } = initializeFirebase();
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (snap.exists()) {
          const data = snap.data();
          setUserData(data);
          setProfileImage(`https://picsum.photos/seed/${data.fullName}/200/200`);
        }
      }
      setIsLoading(false);
    };

    fetchProfile();
  }, [user, authLoading]);

  const handleCopyLink = () => {
    const profileUrl = `campusconnect.app/u/${userData?.username || 'user'}`;
    navigator.clipboard.writeText(profileUrl);
    setCopied(true);
    toast({
      title: "Link Copied!",
      description: "Profile URL has been copied to your clipboard.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'banner') => {
    const file = e.target.files?.[0];
    if (file) {
      const imageUrl = URL.createObjectURL(file);
      if (type === 'avatar') {
        setProfileImage(imageUrl);
        toast({ title: "Avatar Updated", description: "Your profile picture has been changed." });
      } else {
        setBannerImage(imageUrl);
        toast({ title: "Banner Updated", description: "Your profile banner has been changed." });
      }
    }
  };

  if (!mounted || isLoading || !userData) return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <Loader2 className="w-10 h-10 animate-spin text-primary" />
    </div>
  );

  const activeBanner = bannerImage || defaultBanner;

  return (
    <div className="min-h-screen bg-background pt-16">
      <Navbar isDashboard />
      
      <div 
        className="relative h-48 md:h-80 bg-muted group transition-all"
        style={{ backgroundImage: `url(${activeBanner})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
      >
        <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]" />
        
        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-20 flex gap-2">
          <input 
            type="file" 
            ref={bannerInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={(e) => handleImageChange(e, 'banner')} 
          />
          <Button 
            variant="secondary" 
            size="sm" 
            className="rounded-full bg-white/90 backdrop-blur-sm gap-2 font-bold shadow-lg h-10 px-4"
            onClick={() => bannerInputRef.current?.click()}
          >
            <ImageIcon className="w-4 h-4" /> Change Banner
          </Button>
        </div>

        <div className="max-w-6xl mx-auto px-4 relative h-full">
          <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 group/avatar">
            <div className="relative">
              <Avatar className="w-40 h-40 md:w-56 md:h-56 border-[10px] border-background shadow-2xl overflow-hidden bg-background">
                <AvatarImage src={profileImage || ''} className="object-cover" />
                <AvatarFallback className="bg-primary text-white text-5xl font-bold">
                  {userData.fullName.split(' ').map((n: string) => n[0]).join('')}
                </AvatarFallback>
              </Avatar>
              
              <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity rounded-full cursor-pointer">
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-white hover:bg-white/20 rounded-full w-12 h-12"
                  onClick={() => avatarInputRef.current?.click()}
                >
                  <Camera className="w-8 h-8" />
                </Button>
                <input 
                  type="file" 
                  ref={avatarInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={(e) => handleImageChange(e, 'avatar')} 
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-4 pt-36 pb-12">
        <div className="flex flex-col items-center space-y-16">
          <div className="flex flex-col items-center text-center space-y-6 max-w-3xl w-full">
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-2">
                <h1 className="text-5xl md:text-7xl font-bold font-headline tracking-tight text-foreground">{userData.fullName}</h1>
                {userData.isEducator && (
                  <Verified className="w-10 h-10 text-primary" title="Verified Educator" />
                )}
              </div>
              <div className="flex flex-wrap items-center justify-center gap-4">
                {userData.isEducator && (
                  <Badge className="bg-primary text-white border-primary/20 px-5 py-2 rounded-full font-black text-xs shadow-lg shadow-primary/20 gap-2">
                    <BookOpen className="w-4 h-4" /> VERIFIED EDUCATOR
                  </Badge>
                )}
                <div className="flex items-center gap-2 bg-yellow-500/10 text-yellow-600 px-5 py-2 rounded-full border border-yellow-500/20 font-black text-sm shadow-sm">
                  <Star className="w-5 h-5 fill-yellow-500" />
                  <span>{userData.rating || '4.5'} AVG RATING</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-2 bg-white/60 backdrop-blur-sm px-8 py-4 rounded-full border border-primary/10 transition-all hover:bg-white/80 group shadow-soft">
              <LinkIcon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              <span className="text-sm font-bold text-muted-foreground tracking-tight">campusconnect.app/u/{userData.username || 'johndoe'}</span>
              <button 
                onClick={handleCopyLink}
                className="ml-3 p-2 hover:bg-primary/10 rounded-xl transition-all text-muted-foreground hover:text-primary"
              >
                {copied ? <Check className="w-5 h-5 text-green-500" /> : <Copy className="w-5 h-5" />}
              </button>
            </div>

            <div className="relative w-full">
              <p className="text-xl leading-relaxed text-muted-foreground bg-white/30 backdrop-blur-md p-12 rounded-[4rem] italic border border-primary/10 shadow-soft max-w-3xl mx-auto relative z-10">
                <Quote className="absolute -top-6 -left-6 w-12 h-12 text-primary/10 -z-10" />
                "{userData.bio || 'Building the future of campus collaboration.'}"
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 w-full">
            <div className="lg:col-span-4 space-y-10">
              <Card className="border-none shadow-soft overflow-hidden bg-white/70 backdrop-blur-sm rounded-[3rem] p-4">
                <CardHeader className="pb-6">
                  <CardTitle className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground flex items-center gap-3">
                    <Trophy className="w-5 h-5 text-yellow-500" /> Milestone Overview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between p-8 bg-white rounded-[2.5rem] border border-primary/5 shadow-sm">
                    <div className="space-y-2">
                      <div className="text-4xl font-black text-primary">{userData.points || 0}</div>
                      <div className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Collab Points</div>
                    </div>
                    <Badge className="bg-primary/10 text-primary border-primary/20 px-4 py-2 font-black rounded-2xl text-[10px] uppercase">TOP 5%</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-8 space-y-20">
              <section className="space-y-10">
                <div className="flex items-center justify-between border-b-4 border-primary/5 pb-8">
                  <h2 className="text-4xl font-black font-headline flex items-center gap-6">
                    <Award className="w-10 h-10 text-primary" /> Domain Expertise
                  </h2>
                </div>
                <div className="flex flex-wrap gap-5">
                  {userData.skills?.map((skill: string, i: number) => (
                    <Badge 
                      key={skill + i} 
                      variant="outline" 
                      className="px-10 py-5 text-lg rounded-[2rem] border-4 border-primary/5 text-foreground font-black bg-white"
                    >
                      {skill}
                    </Badge>
                  )) || <p className="text-muted-foreground">Add skills to your profile.</p>}
                </div>
              </section>

              <section className="space-y-10">
                <div className="flex items-center justify-between border-b-4 border-primary/5 pb-8">
                  <h2 className="text-4xl font-black font-headline flex items-center gap-6">
                    <MessageSquare className="w-10 h-10 text-primary" /> Peer Feedback
                  </h2>
                </div>
                <div className="grid grid-cols-1 gap-8">
                  {MOCK_FEEDBACK.map((review) => (
                    <Card key={review.id} className="border-none shadow-soft bg-white rounded-[3rem] overflow-hidden">
                      <CardContent className="p-10 flex flex-col md:flex-row gap-8 items-start">
                        <div className="shrink-0 space-y-4 flex flex-col items-center text-center w-full md:w-auto">
                          <Avatar className="w-20 h-20 border-4 border-primary/5 shadow-md">
                            <AvatarImage src={review.avatar} />
                            <AvatarFallback>{review.reviewer[0]}</AvatarFallback>
                          </Avatar>
                          <div className="space-y-1">
                            <h4 className="font-black text-sm">{review.reviewer}</h4>
                            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{review.role}</p>
                          </div>
                        </div>
                        <div className="flex-1 space-y-4 relative">
                          <Quote className="absolute -top-4 -left-4 w-10 h-10 text-primary/5 -z-0" />
                          <p className="text-lg text-muted-foreground leading-relaxed italic relative z-10">
                            "{review.comment}"
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
