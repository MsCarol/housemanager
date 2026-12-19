import { HouseBuildManager } from "@/components/HouseBuildManager";
import { PlanHero } from "@/components/plan/PlanHero";

export default function Home() {
  return (
    <>
      <PlanHero />
      <div id="manager" className="flex flex-1 flex-col">
        <HouseBuildManager />
      </div>
    </>
  );
}
