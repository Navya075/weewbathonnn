'use client';

import { useEffect } from 'react';
import { useUser, initializeFirebase } from '@/firebase';
import { collection, addDoc, query, where, getDocs, serverTimestamp } from 'firebase/firestore';
import { differenceInHours, parseISO } from 'date-fns';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError, type SecurityRuleContext } from '@/firebase/errors';
import { toast } from '@/hooks/use-toast';

interface DeadlineMonitorProps {
  projects: any[];
}

export function DeadlineMonitor({ projects }: DeadlineMonitorProps) {
  const { user } = useUser();

  useEffect(() => {
    if (!user || projects.length === 0) return;

    const checkDeadlines = async () => {
      const { db } = initializeFirebase();
      const now = new Date();

      for (const project of projects) {
        if (!project.dueDate) continue;

        let deadline;
        try {
          deadline = parseISO(project.dueDate);
        } catch (e) {
          continue;
        }
        
        const hoursLeft = differenceInHours(deadline, now);

        // Alert if deadline is within 48 hours
        if (hoursLeft > 0 && hoursLeft <= 48) {
          const notificationsRef = collection(db, 'users', user.uid, 'notifications');
          const q = query(
            notificationsRef, 
            where('link', '==', `/team/${project.id}`),
            where('type', '==', 'alert')
          );
          
          try {
            const existing = await getDocs(q);
            if (existing.empty) {
              const notificationData = {
                title: "Deadline Critical! ⏳",
                message: `The mission "${project.title}" concludes in less than 48 hours.`,
                type: 'alert',
                timestamp: serverTimestamp(),
                read: false,
                link: `/team/${project.id}`
              };

              addDoc(notificationsRef, notificationData).then(() => {
                toast({
                  title: "New Protocol Alert",
                  description: `Check your notifications: Deadline near for ${project.title}`,
                });
              }).catch(async (error) => {
                errorEmitter.emit('permission-error', new FirestorePermissionError({
                  path: notificationsRef.path,
                  operation: 'create',
                  requestResourceData: notificationData,
                }));
              });
            }
          } catch (e) {
            // Silently fail query
          }
        }
      }
    };

    checkDeadlines();
  }, [user, projects]);

  return null;
}