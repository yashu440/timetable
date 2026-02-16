import { GraduationCap } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Logo({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 text-sidebar-foreground',
        className
      )}
    >
      <div className="rounded-lg bg-sidebar-primary p-2">
        <GraduationCap className="h-6 w-6 text-sidebar-primary-foreground" />
      </div>
      <span className="text-lg font-bold font-headline group-data-[collapsible=icon]:hidden">
        EduSchedule AI
      </span>
    </div>
  );
}
