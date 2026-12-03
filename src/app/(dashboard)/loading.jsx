import { Loader2 } from 'lucide-react';

export default function DashboardLoading() {
  return (
    <div className="flex h-[60vh] w-full flex-col items-center justify-center gap-2 text-zinc-500">
      <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
      <span className="text-xs font-medium">Loading workspace...</span>
    </div>
  );
}