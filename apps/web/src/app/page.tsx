import { AppShell } from "@/components/app-shell";
import { HomeHero } from "@/components/home-hero";

export default function HomePage() {
  return (
    <AppShell scrim="hero" hideFooter>
      <HomeHero />
    </AppShell>
  );
}
