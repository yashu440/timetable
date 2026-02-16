import { z } from 'zod';
import type { GenerateOptimizedTimetableOutput } from '@/ai/flows/generate-optimized-timetable';
import type { SuggestConstraintRelaxationsOutput } from '@/ai/flows/suggest-constraint-relaxations';

export const subjectSchema = z.object({
  name: z.string().min(1, 'Subject name is required.'),
  classesPerWeek: z.coerce.number().min(1, 'Must be at least 1.'),
  facultyNames: z.string().min(1, 'At least one faculty name is required.'),
});

export const fixedSlotSchema = z.object({
  subject: z.string().min(1, 'Subject name is required.'),
  day: z.enum(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']),
  time: z.string().regex(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]-([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 'Invalid time format (e.g., 09:00-10:00).'),
  classroom: z.string().min(1, 'Classroom is required.'),
});

export const timetableFormSchema = z.object({
  numClassrooms: z.coerce.number().int().min(1, 'At least one classroom is required.'),
  numBatches: z.coerce.number().int().min(1, 'At least one batch is required.'),
  maxClassesPerDay: z.coerce.number().int().min(1, 'Must be at least 1.'),
  avgFacultyLeavesPerMonth: z.coerce.number().min(0, 'Cannot be negative.'),
  subjects: z.array(subjectSchema).min(1, 'At least one subject is required.'),
  specialFixedSlots: z.array(fixedSlotSchema).optional(),
});

export type TimetableFormValues = z.infer<typeof timetableFormSchema>;

export type GenerationResult = {
  timetables: GenerateOptimizedTimetableOutput | null;
  suggestions: SuggestConstraintRelaxationsOutput | null;
  error: string | null;
}
