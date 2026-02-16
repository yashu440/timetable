import type { GenerateOptimizedTimetableOutput } from '@/ai/flows/generate-optimized-timetable';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

type Schedule = GenerateOptimizedTimetableOutput[0]['schedule'];

interface TimetableViewProps {
  schedule: Schedule;
}

const timeSlots = [
  '09:00-10:00',
  '10:00-11:00',
  '11:00-12:00',
  '12:00-13:00',
  '13:00-14:00',
  '14:00-15:00',
  '15:00-16:00',
  '16:00-17:00',
];

const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function TimetableView({ schedule }: TimetableViewProps) {
  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead className="w-[120px]">Time</TableHead>
            {daysOfWeek.map(day => (
              <TableHead key={day}>{day}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {timeSlots.map(slot => (
            <TableRow key={slot}>
              <TableCell className="font-medium">{slot}</TableCell>
              {daysOfWeek.map(day => {
                const classesForSlot = schedule.filter(c => c.day === day && c.time === slot);
                return (
                  <TableCell key={day}>
                    <div className="flex flex-wrap gap-2">
                      {classesForSlot.length > 0 ? (
                        classesForSlot.map((classInfo, index) => (
                          <Card key={index} className="w-full max-w-[200px] bg-accent/20">
                            <CardHeader className="p-2">
                              <CardTitle className="text-sm">{classInfo.subject}</CardTitle>
                              <CardDescription className="text-xs">{classInfo.batch}</CardDescription>
                            </CardHeader>
                            <CardContent className="p-2 text-xs text-muted-foreground">
                              <p>{classInfo.faculty}</p>
                              <p>{classInfo.classroom}</p>
                            </CardContent>
                          </Card>
                        ))
                      ) : (
                        <div className="h-24"></div>
                      )}
                    </div>
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
