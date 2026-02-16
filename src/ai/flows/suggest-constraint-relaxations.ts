'use server';
/**
 * @fileOverview This flow suggests which scheduling constraints to relax when a timetable cannot be generated.
 *
 * - suggestConstraintRelaxations - A function that handles the constraint relaxation suggestion process.
 * - SuggestConstraintRelaxationsInput - The input type for the suggestConstraintRelaxations function.
 * - SuggestConstraintRelaxationsOutput - The return type for the suggestConstraintRelaxations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestConstraintRelaxationsInputSchema = z.object({
  descriptionOfProblem: z
    .string()
    .describe(
      'A clear description of why the timetable generation failed, highlighting the conflicting constraints.'
    ),
  currentSchedulingParameters: z
    .object({
      numberOfClassroomsAvailable: z
        .number()
        .describe('Current number of classrooms available.'),
      numberOfLaboratoriesAvailable: z
        .number()
        .optional()
        .describe('Current number of laboratories available.'),
      numberOfBatches: z
        .number()
        .describe('Current number of student batches.'),
      numberOfSubjectsPerSemester: z
        .number()
        .describe('Current number of subjects to be taught in the semester.'),
      maxClassesPerDay: z
        .number()
        .describe(
          'Maximum number of classes allowed per day for students/faculty.'
        ),
      classesPerSubjectPerWeek: z
        .string()
        .describe(
          'Average number of classes to be conducted for a subject per week (e.g., "3 classes").'
        ),
      numberOfFacultiesAvailable: z
        .number()
        .describe('Current number of faculties available.'),
      averageLeavesPerFacultyMonthly: z
        .number()
        .describe('Average number of leaves a faculty member takes in a month.'),
      specialClassesFixedSlotsDescription: z
        .string()
        .optional()
        .describe(
          'Description of special classes with fixed slots (e.g., "Monday 9-11 AM: Physics Lab").'
        ),
    })
    .describe('The current scheduling parameters that led to the conflict.'),
});
export type SuggestConstraintRelaxationsInput = z.infer<
  typeof SuggestConstraintRelaxationsInputSchema
>;

const SuggestConstraintRelaxationsOutputSchema = z.object({
  summary: z
    .string()
    .describe('A brief summary of the suggested relaxations and their overall goal.'),
  suggestions: z
    .array(
      z.object({
        constraintName: z
          .string()
          .describe(
            'The name of the parameter/constraint to relax (e.g., "maxClassesPerDay", "numberOfClassroomsAvailable").'
          ),
        currentValue: z
          .any()
          .describe('The current value of the constraint being relaxed.'),
        suggestedNewValue: z
          .any()
          .describe(
            'The suggested new value or condition for the constraint after relaxation.'
          ),
        justification: z
          .string()
          .describe(
            'Explanation for why this constraint relaxation is suggested and how it helps resolve conflicts.'
          ),
        potentialImpact: z
          .string()
          .describe(
            'Potential positive or negative impact of this relaxation on students, faculty, or resources.'
          ),
      })
    )
    .describe(
      'A list of specific suggestions for relaxing constraints, including the current value, suggested new value, justification, and potential impact.'
    ),
});
export type SuggestConstraintRelaxationsOutput = z.infer<
  typeof SuggestConstraintRelaxationsOutputSchema
>;

export async function suggestConstraintRelaxations(
  input: SuggestConstraintRelaxationsInput
): Promise<SuggestConstraintRelaxationsOutput> {
  return suggestConstraintRelaxationsFlow(input);
}

const suggestConstraintRelaxationsPrompt = ai.definePrompt({
  name: 'suggestConstraintRelaxationsPrompt',
  input: {schema: SuggestConstraintRelaxationsInputSchema},
  output: {schema: SuggestConstraintRelaxationsOutputSchema},
  prompt: `You are an expert academic scheduling assistant. Your task is to analyze conflicting timetable constraints and suggest minimal relaxations to enable a workable solution. The goal is to provide options that minimize negative impacts on students, faculty, and resource utilization while achieving learning outcomes.\n\nA timetable could not be generated with the following parameters and problem description:\n\nProblem Description: {{{descriptionOfProblem}}}\n\nCurrent Scheduling Parameters:\n- Number of Classrooms Available: {{{currentSchedulingParameters.numberOfClassroomsAvailable}}}\n- {{#if currentSchedulingParameters.numberOfLaboratoriesAvailable}}Number of Laboratories Available: {{{currentSchedulingParameters.numberOfLaboratoriesAvailable}}}\n- {{/if}}Number of Batches: {{{currentSchedulingParameters.numberOfBatches}}}\n- Number of Subjects per Semester: {{{currentSchedulingParameters.numberOfSubjectsPerSemester}}}\n- Maximum Classes per Day: {{{currentSchedulingParameters.maxClassesPerDay}}}\n- Classes per Subject per Week: {{{currentSchedulingParameters.classesPerSubjectPerWeek}}}\n- Number of Faculties Available: {{{currentSchedulingParameters.numberOfFacultiesAvailable}}}\n- Average Leaves per Faculty Monthly: {{{currentSchedulingParameters.averageLeavesPerFacultyMonthly}}}\n- {{#if currentSchedulingParameters.specialClassesFixedSlotsDescription}}Special Classes Fixed Slots: {{{currentSchedulingParameters.specialClassesFixedSlotsDescription}}}\n{{/if}}\nAnalyze these parameters and the problem. Identify which constraints are most likely causing the conflict and suggest specific, actionable ways to relax them. For each suggestion, provide the current value, a suggested new value or condition, a clear justification for why this relaxation is helpful, and a potential impact. Prioritize suggestions that have the least negative impact.\n\nProvide your output in a JSON format matching the following schema, ensuring all fields are populated accurately.`
});

const suggestConstraintRelaxationsFlow = ai.defineFlow(
  {
    name: 'suggestConstraintRelaxationsFlow',
    inputSchema: SuggestConstraintRelaxationsInputSchema,
    outputSchema: SuggestConstraintRelaxationsOutputSchema,
  },
  async input => {
    const {output} = await suggestConstraintRelaxationsPrompt(input);
    if (!output) {
      throw new Error('Failed to generate constraint relaxation suggestions.');
    }
    return output;
  }
);
