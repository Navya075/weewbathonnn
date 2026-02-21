
"use client";

import { useEffect } from 'react';
import { useUser, initializeFirebase } from '@/firebase';
import { collection, addDoc, query, where, getDocs, serverTimestamp } from 'firebase/firestore';
import { differenceInHours, parseISO } from 'date-fns';

interface DeadlineMonitorProps {
  projects: any[];
}

/**
 * Monitors project deadlines and creates notifications if they are near (within 48 hours).
 */
export function DeadlineMonitor({ projects }: DeadlineMonitorProps) {
  const { user } = useUser();

  useEffect(() => {
    if (!user || projects.length === 0) return;

    const checkDeadlines = async () => {
      const { db } = initializeFirebase();
      const now = new Date();

      for (const project of projects) {
        if (!project.dueDate) continue;

        const deadline = parseISO(project.dueDate);
        const hoursLeft = differenceInHours(deadline, now);

        // Alert if deadline is within 48 hours and in the future
        if (hoursLeft > 0 && hoursLeft <= 48) {
          // Check if we already sent a notification for this project's deadline
          const notificationsRef = collection(db, 'users', user.uid, 'notifications');
          const q = query(
            notificationsRef, 
            where('link', '==', `/team/${project.id}`),
            where('type', '==', 'alert')
          );
          
          const existing = await getDocs(q);
          
          // If no recent alert exists for this project, create one
          if (existing.empty) {
            addDoc(notificationsRef, {
              title: "Deadline Approaching! ⏳",
              message: `The mission "${project.title}" has a deadline in less than 48 hours. Sync with your squad!`,
              type: 'alert',
              timestamp: serverTimestamp(),
              read: false,
              link: `/team/${project.id}`
            });
          }
        }
      }
    };

    checkDeadlines();
  }, [user, projects]);

  return null; // Logic only component
}
