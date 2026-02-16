import type { SuggestConstraintRelaxationsOutput } from '@/ai/flows/suggest-constraint-relaxations';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Lightbulb, AlertTriangle, ArrowRight, Target } from 'lucide-react';

interface ConstraintSuggestionsProps {
  error: string | null;
  data: SuggestConstraintRelaxationsOutput;
}

export default function ConstraintSuggestions({ error, data }: ConstraintSuggestionsProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
            <div className="flex-shrink-0 bg-yellow-400/10 text-yellow-500 rounded-full p-3">
                <Lightbulb className="h-6 w-6" />
            </div>
            <div>
                <CardTitle className="font-headline text-xl">AI-Powered Suggestions</CardTitle>
                <CardDescription>
                {error || "An optimal timetable couldn't be generated. Here are some suggestions to relax constraints."}
                </CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Summary of Suggestions</AlertTitle>
          <AlertDescription>{data.summary}</AlertDescription>
        </Alert>
        
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Detailed Suggestions</h3>
          {data.suggestions.map((suggestion, index) => (
            <Card key={index} className="bg-secondary/50">
              <CardContent className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-semibold text-primary">{suggestion.constraintName}</h4>
                  <div className="flex items-center gap-2 text-sm mt-2">
                    <span>{String(suggestion.currentValue)}</span>
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                    <span className="font-bold text-primary">{String(suggestion.suggestedNewValue)}</span>
                  </div>
                   <p className="text-xs text-muted-foreground mt-2">{suggestion.justification}</p>
                </div>
                <div>
                   <div className="flex items-start gap-2">
                      <Target className="h-4 w-4 mt-1 text-green-600 flex-shrink-0" />
                      <div>
                        <h5 className="font-semibold text-sm">Potential Impact</h5>
                        <p className="text-xs text-muted-foreground">{suggestion.potentialImpact}</p>
                      </div>
                   </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
