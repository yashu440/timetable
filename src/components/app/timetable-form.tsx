'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { timetableFormSchema, type TimetableFormValues } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle, Trash2, Loader2 } from 'lucide-react';

interface TimetableFormProps {
  onSubmit: (values: TimetableFormValues) => void;
  isLoading: boolean;
}

const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

export function TimetableForm({ onSubmit, isLoading }: TimetableFormProps) {
  const form = useForm<TimetableFormValues>({
    resolver: zodResolver(timetableFormSchema),
    defaultValues: {
      numClassrooms: 10,
      numBatches: 5,
      maxClassesPerDay: 5,
      avgFacultyLeavesPerMonth: 2,
      subjects: [{ name: 'Intro to AI', classesPerWeek: 4, facultyNames: 'Dr. Alan Turing, Dr. Grace Hopper' }],
      specialFixedSlots: [],
    },
  });

  const { fields: subjectFields, append: appendSubject, remove: removeSubject } = useFieldArray({
    control: form.control,
    name: 'subjects',
  });

  const { fields: slotFields, append: appendSlot, remove: removeSlot } = useFieldArray({
    control: form.control,
    name: 'specialFixedSlots',
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Generate Timetable</CardTitle>
            <CardDescription>
              Enter the parameters below to generate optimized timetables using AI.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <FormField control={form.control} name="numClassrooms" render={({ field }) => (
                <FormItem>
                  <FormLabel>Classrooms</FormLabel>
                  <FormControl><Input type="number" placeholder="e.g., 10" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="numBatches" render={({ field }) => (
                <FormItem>
                  <FormLabel>Student Batches</FormLabel>
                  <FormControl><Input type="number" placeholder="e.g., 5" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="maxClassesPerDay" render={({ field }) => (
                <FormItem>
                  <FormLabel>Max Classes/Day</FormLabel>
                  <FormControl><Input type="number" placeholder="e.g., 5" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="avgFacultyLeavesPerMonth" render={({ field }) => (
                <FormItem>
                  <FormLabel>Avg. Faculty Leaves</FormLabel>
                  <FormControl><Input type="number" placeholder="e.g., 2" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
          </CardContent>
        </Card>

        <Accordion type="multiple" defaultValue={['subjects']} className="w-full">
          <AccordionItem value="subjects">
            <AccordionTrigger>
              <h3 className="text-lg font-medium font-headline">Subjects & Faculty</h3>
            </AccordionTrigger>
            <AccordionContent className="p-1">
              <div className="space-y-4">
                {subjectFields.map((field, index) => (
                  <Card key={field.id} className="bg-secondary/50">
                    <CardContent className="p-4 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                      <FormField control={form.control} name={`subjects.${index}.name`} render={({ field }) => (
                        <FormItem className="md:col-span-2">
                          <FormLabel>Subject Name</FormLabel>
                          <FormControl><Input placeholder="e.g., Quantum Physics" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name={`subjects.${index}.classesPerWeek`} render={({ field }) => (
                        <FormItem>
                          <FormLabel>Classes/Week</FormLabel>
                          <FormControl><Input type="number" placeholder="e.g., 4" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <div className="flex gap-2 items-center">
                        <FormField control={form.control} name={`subjects.${index}.facultyNames`} render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel>Faculty Names</FormLabel>
                            <FormControl><Input placeholder="e.g., Dr. Turing, Dr. Hopper" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeSubject(index)} className="text-muted-foreground hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                <Button type="button" variant="outline" onClick={() => appendSubject({ name: '', classesPerWeek: 3, facultyNames: '' })}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Subject
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="fixed-slots">
            <AccordionTrigger>
              <h3 className="text-lg font-medium font-headline">Special Fixed Slots (Optional)</h3>
            </AccordionTrigger>
            <AccordionContent className="p-1">
              <div className="space-y-4">
                {slotFields.map((field, index) => (
                  <Card key={field.id} className="bg-secondary/50">
                    <CardContent className="p-4 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                      <FormField control={form.control} name={`specialFixedSlots.${index}.subject`} render={({ field }) => (
                        <FormItem>
                          <FormLabel>Subject</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a subject" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {form.watch('subjects').map(s => s.name && <SelectItem key={s.name} value={s.name}>{s.name}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name={`specialFixedSlots.${index}.day`} render={({ field }) => (
                        <FormItem>
                          <FormLabel>Day</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a day" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {weekDays.map(day => <SelectItem key={day} value={day}>{day}</SelectItem>)}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={form.control} name={`specialFixedSlots.${index}.time`} render={({ field }) => (
                        <FormItem>
                          <FormLabel>Time Slot</FormLabel>
                          <FormControl><Input placeholder="09:00-10:00" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <div className="flex gap-2 items-center">
                        <FormField control={form.control} name={`specialFixedSlots.${index}.classroom`} render={({ field }) => (
                          <FormItem className="flex-1">
                            <FormLabel>Classroom</FormLabel>
                            <FormControl><Input placeholder="C101" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )} />
                        <Button type="button" variant="ghost" size="icon" onClick={() => removeSlot(index)} className="text-muted-foreground hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                <Button type="button" variant="outline" onClick={() => appendSlot({ subject: '', day: 'Monday', time: '', classroom: '' })}>
                  <PlusCircle className="mr-2 h-4 w-4" /> Add Fixed Slot
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>

        <div className="flex justify-end">
          <Button type="submit" size="lg" disabled={isLoading}>
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Generate with AI
          </Button>
        </div>
      </form>
    </Form>
  );
}
