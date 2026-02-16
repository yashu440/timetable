'use client';

import type { GenerateOptimizedTimetableOutput } from '@/ai/flows/generate-optimized-timetable';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import TimetableView from '@/components/app/timetable-view';
import { Activity, Clock, CheckCircle, Download } from 'lucide-react';

interface TimetableDisplayProps {
  data: GenerateOptimizedTimetableOutput;
}

export default function TimetableDisplay({ data }: TimetableDisplayProps) {
  if (!data || data.length === 0) {
    return (
      <Card>
        <CardContent className="p-6 text-center text-muted-foreground">
          No timetable options could be generated with the given parameters.
        </CardContent>
      </Card>
    );
  }

  return (
    <Tabs defaultValue={data[0].id} className="w-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold font-headline">Generated Options</h2>
        <TabsList>
          {data.map((timetable) => (
            <TabsTrigger key={timetable.id} value={timetable.id}>
              {timetable.id}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {data.map((timetable) => (
        <TabsContent key={timetable.id} value={timetable.id}>
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div>
                  <CardTitle className="font-headline text-xl">{timetable.id}</CardTitle>
                  <CardDescription className="mt-1">{timetable.summary}</CardDescription>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button variant="outline"><Download className="mr-2" /> Export</Button>
                  <Button><CheckCircle className="mr-2" /> Approve & Finalize</Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <Card className="bg-secondary/50">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Classroom Utilization</CardTitle>
                    <Activity className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{timetable.metrics.classroomUtilizationPercentage}%</div>
                  </CardContent>
                </Card>
                <Card className="bg-secondary/50">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Avg. Faculty Workload</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{timetable.metrics.avgFacultyWorkloadHoursPerWeek.toFixed(1)} <span className="text-sm text-muted-foreground">hrs/week</span></div>
                  </CardContent>
                </Card>
                <Card className="bg-secondary/50">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">Learning Outcome Impact</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Badge variant={
                      timetable.metrics.potentialLearningOutcomeImpact.toLowerCase().includes("high") ? "default" :
                        timetable.metrics.potentialLearningOutcomeImpact.toLowerCase().includes("medium") ? "secondary" : "destructive"
                    }>{timetable.metrics.potentialLearningOutcomeImpact}</Badge>
                  </CardContent>
                </Card>
              </div>

              <TimetableView schedule={timetable.schedule} />
            </CardContent>
          </Card>
        </TabsContent>
      ))}
    </Tabs>
  );
}
