/**
 * Statistics for Data Science — course assembly.
 *
 * Content lives in typed data files, one per part (mirroring the Mathematics
 * course). Every Python output in every part is machine-verified by
 * scripts/verify-stats-outputs.ts; every lesson carries all ten pedagogical
 * steps, enforced by the same script.
 *
 * The course serves School C (Statistics): each registry subject is bridged
 * to the part that most advances it (see statsSubjectBridge in
 * src/lib/academy/student.ts).
 */
import type { StatCourse } from "@/lib/statscourse/types";
import { partA } from "./part-a";
import { partB } from "./part-b";
import { partC } from "./part-c";
import { partD } from "./part-d";
import { partE } from "./part-e";
import { STATS_DIAGNOSTIC } from "./diagnostic";

export { STATS_DIAGNOSTIC };

export const STATS_COURSE: StatCourse = {
  slug: "stats",
  title: "Statistics for Data Science",
  subtitle: "From describing data to reasoning under uncertainty — for people who have nodded along too long",
  description:
    "The complete statistics of data science, rebuilt for the cautious: every topic starts with an everyday " +
    "scene, then plain words, then the proper names, then interactive labs you can bend, then derivations with " +
    "no leaps, worked numbers, real Python, and the exact place modern data work uses it. A prerequisite " +
    "diagnostic places you honestly, and an adaptive revision radar walks you back through anything shaky — " +
    "always in dependency order.",
  parts: [
    partA,
    partB,
    partC,
    partD,
    partE,
  ],
  diagnostic: STATS_DIAGNOSTIC,
};
