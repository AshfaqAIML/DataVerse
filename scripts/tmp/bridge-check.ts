import { AUTHORED_COURSES } from "@/lib/academy/student";
const all = AUTHORED_COURSES as unknown as Record<string, { href: string; label: string; lessons: number }>;
console.log("data-collection:", JSON.stringify(all["data-collection"], null, 2));
console.log("total bridged subjects:", Object.keys(all).length);
