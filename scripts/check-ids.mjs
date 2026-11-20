import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
const lesson = await p.lesson.findFirst({ where: { slug: { contains: 'why-python' } }, select: { id: true, title: true, slug: true } });
const anyLesson = await p.lesson.findFirst({ select: { id: true, title: true, slug: true } });
const quiz = await p.quiz.findFirst({ select: { id: true, title: true } });
const quizAny = await p.quiz.findFirst({ where: { title: { contains: 'Variables' } }, select: { id: true, title: true } });
console.log(JSON.stringify({ whyPython: lesson, anyLesson, quizFirst: quiz, quizVars: quizAny }, null, 1));
await p.$disconnect();
