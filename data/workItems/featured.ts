import { labs } from "@/data/labs";

const featuredLabSlugs = ["abstract-wave-visual", "organic-formula"];

export const featuredLabs = featuredLabSlugs.flatMap((slug) =>
  labs.filter((lab) => lab.slug === slug),
);
