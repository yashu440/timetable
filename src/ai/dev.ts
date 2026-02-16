import { config } from 'dotenv';
config();

import '@/ai/flows/generate-optimized-timetable.ts';
import '@/ai/flows/suggest-constraint-relaxations.ts';