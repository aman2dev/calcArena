import { AppShell } from "@/components/app-shell";
import { DrillArena } from "@/components/drill-arena";

export default function DrillPage() {
  return (
    <AppShell scrim="arena" hideFooter>
      <DrillArena />
    </AppShell>
  );
}

