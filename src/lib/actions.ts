'use server';

import { generateOptimizedTimetable } from '@/ai/flows/generate-optimized-timetable';
import { suggestConstraintRelaxations } from '@/ai/flows/suggest-constraint-relaxations';
import type { TimetableFormValues, GenerationResult } from './definitions';

export async function generateTimetableAction(
  values: TimetableFormValues
): Promise<GenerationResult> {
  try {
    const subjectsList = values.subjects.map(s => s.name);
    const classesPerSubjectPerWeek = values.subjects.reduce((acc, s) => {
      acc[s.name] = s.classesPerWeek;
      return acc;
    }, {} as Record<string, number>);
    const facultyAvailability = values.subjects.reduce((acc, s) => {
      acc[s.name] = s.facultyNames.split(',').map(name => name.trim()).filter(Boolean);
      return acc;
    }, {} as Record<string, string[]>);

    const input = {
      numClassrooms: values.numClassrooms,
      numBatches: values.numBatches,
      subjects: subjectsList,
      maxClassesPerDay: values.maxClassesPerDay,
      classesPerSubjectPerWeek,
      facultyAvailability,
      avgFacultyLeavesPerMonth: values.avgFacultyLeavesPerMonth,
      specialFixedSlots: values.specialFixedSlots,
    };

    const timetables = await generateOptimizedTimetable(input);

    if (timetables && timetables.length > 0) {
      return { timetables, suggestions: null, error: null };
    } else {
      // If generation returns empty, try to get suggestions
      const allFacultyNames = values.subjects.flatMap(s => s.facultyNames.split(',').map(n => n.trim()).filter(Boolean));
      const uniqueFacultyCount = new Set(allFacultyNames).size;

      const suggestionInput = {
        descriptionOfProblem: "The AI model could not generate a valid timetable with the provided constraints. There might be conflicts in resource allocation, faculty availability, or class density.",
        currentSchedulingParameters: {
          numberOfClassroomsAvailable: values.numClassrooms,
          numberOfBatches: values.numBatches,
          numberOfSubjectsPerSemester: subjectsList.length,
          maxClassesPerDay: values.maxClassesPerDay,
          classesPerSubjectPerWeek: `${Object.values(classesPerSubjectPerWeek).reduce((a, b) => a + b, 0) / subjectsList.length} (avg)`,
          numberOfFacultiesAvailable: uniqueFacultyCount,
          averageLeavesPerFacultyMonthly: values.avgFacultyLeavesPerMonth,
          specialClassesFixedSlotsDescription: values.specialFixedSlots && values.specialFixedSlots.length > 0 ? `${values.specialFixedSlots.length} fixed slots` : "None",
        }
      }
      const suggestions = await suggestConstraintRelaxations(suggestionInput);
      return { timetables: null, suggestions, error: "Could not generate a timetable. See suggestions below." };
    }

  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
    return { timetables: null, suggestions: null, error: `Failed to generate timetable: ${errorMessage}` };
  }
}
