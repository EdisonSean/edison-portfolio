import { clothWorks } from "@/data/workItems/cloth";
import { featuredLabs } from "@/data/workItems/featured";
import type { ArchiveProjectEntry } from "@/components/archive/ArchiveContent";
import { fluidWorks } from "@/data/workItems/fluid";
import { particlesWorks } from "@/data/workItems/particles";
import { proceduralWorks } from "@/data/workItems/procedural";
import { pyroWorks } from "@/data/workItems/pyro";
import type { WorkItem } from "@/data/workItems/types";
import type { WorkCategory } from "@/data/workCategories";

export type { WorkItem } from "@/data/workItems/types";

const workGroups: WorkItem[][] = [
  clothWorks,
  particlesWorks,
  fluidWorks,
  proceduralWorks,
  pyroWorks,
];

export const works: WorkItem[] = Array.from(
  new Map(workGroups.flat().map((work) => [work.slug, work])).values(),
);

function compareFeaturedWorks(a: WorkItem, b: WorkItem) {
  const aOrder = a.featuredOrder ?? Number.MAX_SAFE_INTEGER;
  const bOrder = b.featuredOrder ?? Number.MAX_SAFE_INTEGER;

  if (aOrder !== bOrder) {
    return aOrder - bOrder;
  }

  return 0;
}

export function getWorksByCategory(
  category: WorkCategory,
): ArchiveProjectEntry[] {
  if (category === "all") {
    return works;
  }

  if (category === "featured") {
    const featuredWorks = works
      .filter((work) => work.featured)
      .sort(compareFeaturedWorks);
    return [...featuredLabs, ...featuredWorks];
  }

  return works.filter((work) =>
    category === "pyro"
      ? work.categories.includes("pyro") || work.categories.includes("rbd")
      : work.categories.includes(category),
  );
}
