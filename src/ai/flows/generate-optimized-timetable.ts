'use server';
/**
 * @fileOverview A Genkit flow for generating optimized class timetables.
 *
 * - generateOptimizedTimetable - A function that handles the timetable generation process.
 * - GenerateOptimizedTimetableInput - The input type for the generateOptimizedTimetable function.
 * - GenerateOptimizedTimetableOutput - The return type for the generateOptimizedTimetable function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Input Schema
const GenerateOptimizedTimetableInputSchema = z.object({
  numClassrooms: z.number().int().positive().describe('The total number of available classrooms.'),
  numBatches: z.number().int().positive().describe('The total number of student batches.'),
  subjects: z.array(z.string()).min(1).describe('A list of subject names to be taught in the semester.'),
  maxClassesPerDay: z.number().int().positive().describe('The maximum number of classes a student batch or faculty can have per day.'),
  classesPerSubjectPerWeek: z.record(z.string(), z.number().int().positive()).describe('A map where keys are subject names and values are the number of classes required per week for that subject.'),
  facultyAvailability: z.record(z.string(), z.array(z.string())).describe('A map where keys are subject names and values are an array of faculty names who can teach that subject.'),
  avgFacultyLeavesPerMonth: z.number().min(0).describe('The average number of leaves a faculty member takes in a month, used for workload balancing considerations.'),
  specialFixedSlots: z.array(z.object({
    subject: z.string().describe('The subject for the fixed slot.'),
    day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']).describe('The day of the week for the fixed slot.'),
    time: z.string().describe('The time slot for the class (e.g., "09:00-10:00").'),
    classroom: z.string().describe('The classroom assigned to the fixed slot.'),
    batch: z.string().optional().describe('The batch assigned to the fixed slot, if applicable.'),
    faculty: z.string().optional().describe('The faculty assigned to the fixed slot, if applicable.'),
  })).optional().describe('An array of classes that have fixed slots in the timetable and cannot be changed.'),
});

export type GenerateOptimizedTimetableInput = z.infer<typeof GenerateOptimizedTimetableInputSchema>;

// Output Schema
const TimetableClassSlotSchema = z.object({
  day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']).describe('The day of the week.'),
  time: z.string().describe('The time slot for the class (e.g., "09:00-10:00").'),
  subject: z.string().describe('The name of the subject.'),
  faculty: z.string().describe('The assigned faculty member (e.g., "Faculty 1").'),
  classroom: z.string().describe('The assigned classroom (e.g., "C101").'),
  batch: z.string().describe('The assigned student batch (e.g., "Batch 1").'),
});

const TimetableSchema = z.object({
  id: z.string().describe('A unique identifier for this timetable option (e.g., "Option 1").'),
  summary: z.string().describe('A brief summary of this timetable option, highlighting its strengths and considerations.'),
  schedule: z.array(TimetableClassSlotSchema).describe('The detailed schedule as a flat list of class slots.'),
  metrics: z.object({
    classroomUtilizationPercentage: z.number().describe('The percentage of classroom utilization (0-100).'),
    avgFacultyWorkloadHoursPerWeek: z.number().describe('The average number of teaching hours per faculty member per week.'),
    potentialLearningOutcomeImpact: z.string().describe('An assessment of how well this timetable supports achieving required learning outcomes.'),
  }).describe('Key performance indicators for this timetable option.'),
});

const GenerateOptimizedTimetableOutputSchema = z.array(TimetableSchema).min(1).describe('An array of multiple optimized timetable options.');

export type GenerateOptimizedTimetableOutput = z.infer<typeof GenerateOptimizedTimetableOutputSchema>;

export async function generateOptimizedTimetable(input: GenerateOptimizedTimetableInput): Promise<GenerateOptimizedTimetableOutput> {
  return generateOptimizedTimetableFlow(input);
}

const generateOptimizedTimetablePrompt = ai.definePrompt({
  name: 'generateOptimizedTimetablePrompt',
  input: { schema: GenerateOptimizedTimetableInputSchema },
  output: { schema: GenerateOptimizedTimetableOutputSchema },
  prompt: `You are an expert in academic timetable generation. Your task is to create multiple optimized class timetables for a higher education institution based on the provided parameters.

Objectives:
- Maximize utilization of classrooms and laboratories.
- Minimize workload on faculty members and students.
- Achieve required learning outcomes.

Constraints and Parameters:
- Total number of available classrooms: {{{numClassrooms}}}
- Total number of student batches: {{{numBatches}}}
- Subjects to be taught this semester: {{{subjects}}}
- Maximum number of classes any student batch or faculty should have per day (to avoid overload): {{{maxClassesPerDay}}}
- Classes required per subject per week (ensure these numbers are met):
{{#each classesPerSubjectPerWeek}}
  - Subject "{{@key}}": {{{this}}} classes per week
{{/each}}
- Faculty available for each subject:
{{#each facultyAvailability}}
  - Subject "{{@key}}": {{#each this}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
{{/each}}
- Average faculty leaves per month: {{{avgFacultyLeavesPerMonth}}} (Consider this when balancing workload; e.g., distribute workload evenly across available faculty and potentially account for contingency.)
- Special classes with fixed slots (these must be honored and no other classes can conflict with them):
{{#if specialFixedSlots}}
{{#each specialFixedSlots}}
  - Subject: {{{subject}}}, Day: {{{day}}}, Time: {{{time}}}, Classroom: {{{classroom}}}{{#if batch}}, Batch: {{{batch}}}{{/if}}{{#if faculty}}, Faculty: {{{faculty}}}{{/if}}
{{/each}}
{{else}}
  None
{{/if}}

Assume a 5-day teaching week (Monday to Friday) with typical class durations (e.g., 1 hour per slot, from 9 AM to 5 PM). Generate at least 3 distinct, fully optimized timetable options. For each timetable, assign faculty members from the list of available faculty for each subject and assign batches (e.g., "Batch 1", "Batch 2", up to total batches). Ensure no clashes for faculty, student batches, or classrooms at any given time. Prioritize efficient use of resources and balanced distribution of workload.
Input: The output must be a JSON array of timetable objects, each containing an 'id', 'summary', 'schedule' (a flat list of class slots including 'day', 'time', 'subject', 'faculty', 'classroom', 'batch'), and 'metrics'.
`
});

const generateOptimizedTimetableFlow = ai.defineFlow(
  {
    name: 'generateOptimizedTimetableFlow',
    inputSchema: GenerateOptimizedTimetableInputSchema,
    outputSchema: GenerateOptimizedTimetableOutputSchema,
  },
  async (input) => {
    const { output } = await generateOptimizedTimetablePrompt(input);
    return output!;
  }
);
