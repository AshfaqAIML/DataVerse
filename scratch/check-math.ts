import { MATH_COURSE } from "@/content/math";
import { allMathLessons, mathCourseMinutes } from "@/lib/mathcourse/types";
const lessons = allMathLessons(MATH_COURSE);
console.log("math lessons:", lessons.length);
console.log("math minutes:", mathCourseMinutes(MATH_COURSE));
console.log("parts:", MATH_COURSE.parts.length);
