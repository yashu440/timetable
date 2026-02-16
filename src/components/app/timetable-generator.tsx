'use client';

import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { TimetableForm } from '@/components/app/timetable-form';
import TimetableDisplay from '@/components/app/timetable-display';
import ConstraintSuggestions from '@/components/app/constraint-suggestions';
import { generateTimetableAction } from '@/lib/actions';
import type { TimetableFormValues, GenerationResult } from '@/lib/definitions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useAuth } from '@/components/auth-provider';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, where, orderBy, getDocs, serverTimestamp, Timestamp } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { History, Clock } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';

interface SavedTimetable {
  id: string;
  createdAt: Timestamp;
  result: GenerationResult;
  summary: string;
}

export default function TimetableGenerator() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GenerationResult | null>(null);
  const [history, setHistory] = useState<SavedTimetable[]>([]);
  const { toast } = useToast();
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      loadHistory();
    } else {
      setHistory([]);
    }
  }, [user]);

  const loadHistory = async () => {
    if (!user) return;
    try {
      const q = query(
        collection(db, 'timetables'),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc')
      );
      const querySnapshot = await getDocs(q);
      const loadedHistory: SavedTimetable[] = [];
      querySnapshot.forEach((doc) => {
        loadedHistory.push({ id: doc.id, ...doc.data() } as SavedTimetable);
      });
      setHistory(loadedHistory);
    } catch (error) {
      console.error("Error loading history:", error);
    }
  };

  const handleFormSubmit = async (values: TimetableFormValues) => {
    setIsLoading(true);
    setResult(null);

    const actionResult = await generateTimetableAction(values);

    if (actionResult.error && !actionResult.suggestions) {
      toast({
        variant: 'destructive',
        title: 'An Error Occurred',
        description: actionResult.error,
      });
    } else if (user && actionResult.timetables) {
      // Save to Firestore if user is logged in
      try {
        await addDoc(collection(db, 'timetables'), {
          userId: user.uid,
          createdAt: serverTimestamp(),
          result: actionResult,
          // Create a summary from the first option or a generic one
          summary: actionResult.timetables[0]?.summary || `Timetable generated with ${values.numClassrooms} classrooms`
        });
        loadHistory(); // Reload history
      } catch (error) {
        console.error("Error saving timetable:", error);
        toast({
          variant: 'destructive',
          title: 'Save Failed',
          description: 'Could not save the generated timetable to your history.',
        });
      }
    }

    setResult(actionResult);
    setIsLoading(false);
  };

  const loadTimetable = (saved: SavedTimetable) => {
    setResult(saved.result);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-3 space-y-8">
          <TimetableForm onSubmit={handleFormSubmit} isLoading={isLoading} />

          {isLoading && (
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <Skeleton className="h-12 w-12 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-[250px]" />
                    <Skeleton className="h-4 w-[200px]" />
                  </div>
                </div>
                <Skeleton className="h-4 w-full mt-6" />
                <Skeleton className="h-4 w-full mt-2" />
                <Skeleton className="h-4 w-3/4 mt-2" />
              </CardContent>
            </Card>
          )}

          {result?.timetables && <TimetableDisplay data={result.timetables} />}

          {result?.suggestions && (
            <ConstraintSuggestions
              error={result.error}
              data={result.suggestions}
            />
          )}
        </div>

        <div className="lg:col-span-1">
          <Card className="h-full max-h-[600px] flex flex-col">
            <CardHeader>
              <div className="flex items-center gap-2">
                <History className="h-5 w-5 text-primary" />
                <CardTitle className="text-lg">History</CardTitle>
              </div>
              <CardDescription>Your previously generated timetables.</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 overflow-hidden p-0">
              {!user ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  Sign in to save and view your history.
                </div>
              ) : history.length === 0 ? (
                <div className="p-4 text-center text-sm text-muted-foreground">
                  No history found. Generate a timetable to get started!
                </div>
              ) : (
                <ScrollArea className="h-full">
                  <div className="flex flex-col p-4 gap-3">
                    {history.map((item) => (
                      <Button
                        key={item.id}
                        variant="outline"
                        className="h-auto flex flex-col items-start gap-1 p-3 text-left w-full whitespace-normal"
                        onClick={() => loadTimetable(item)}
                      >
                        <div className="font-medium text-sm line-clamp-2 w-full">{item.summary}</div>
                        <div className="flex items-center text-xs text-muted-foreground w-full">
                          <Clock className="h-3 w-3 mr-1" />
                          {item.createdAt ? format(item.createdAt.toDate(), 'PP p') : 'Just now'}
                        </div>
                      </Button>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
