import { AUTHORED_COURSES } from "@/lib/academy/student";
const all = AUTHORED_COURSES as unknown as Record<string, { href: string; label: string; lessons: number }>;
console.log("backpropagation:", JSON.stringify(all["backpropagation"], null, 2));
