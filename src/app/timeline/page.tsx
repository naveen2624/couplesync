import { AppShell } from "@/components/layout/AppShell";
import { Timeline } from "@/components/timeline/Timeline";

export default function TimelinePage() {
  return (
    <AppShell>
      <h1 className="mb-5 font-display text-2xl font-bold">Your Timeline</h1>
      <Timeline />
    </AppShell>
  );
}
