import "dotenv/config";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";

import * as schema from "../db/schema";

const sql = neon(process.env.DATABASE_URL!);
const db = drizzle(sql, { schema });

const courses = [
  { id: 1, title: "Spanish", imageSrc: "/es.svg" },
  { id: 2, title: "French", imageSrc: "/fr.svg" },
  { id: 3, title: "Croatian", imageSrc: "/hr.svg" },
  { id: 4, title: "Italian", imageSrc: "/it.svg" },
  { id: 5, title: "Japanese", imageSrc: "/jp.svg" },
];

const content: Record<
  number,
  { title: string; description: string; lessons: string[] }[]
> = {
  1: [
    { title: "Unit 1", description: "Saludos y presentaciones (Greetings)", lessons: ["Hola y adiós", "Me llamo...", "Por favor y gracias"] },
    { title: "Unit 2", description: "La comida y la familia (Food & family)", lessons: ["Comida", "La familia", "Números 1-10"] },
  ],
  2: [
    { title: "Unit 1", description: "Salutations (Greetings)", lessons: ["Bonjour et au revoir", "Je m'appelle...", "S'il vous plaît et merci"] },
    { title: "Unit 2", description: "La nourriture et la famille (Food & family)", lessons: ["Nourriture", "La famille", "Les nombres 1-10"] },
  ],
  3: [
    { title: "Unit 1", description: "Pozdravi (Greetings)", lessons: ["Bok i doviđenja", "Zovem se...", "Molim i hvala"] },
    { title: "Unit 2", description: "Hrana i obitelj (Food & family)", lessons: ["Hrana", "Obitelj", "Brojevi 1-10"] },
  ],
  4: [
    { title: "Unit 1", description: "Saluti (Greetings)", lessons: ["Ciao e arrivederci", "Mi chiamo...", "Per favore e grazie"] },
    { title: "Unit 2", description: "Cibo e famiglia (Food & family)", lessons: ["Cibo", "La famiglia", "Numeri 1-10"] },
  ],
  5: [
    { title: "Unit 1", description: "あいさつ (Greetings)", lessons: ["こんにちは / さようなら", "わたしは...です", "ありがとう"] },
    { title: "Unit 2", description: "たべものとかぞく (Food & family)", lessons: ["たべもの", "かぞく", "かず 1-10"] },
  ],
};

const main = async () => {
  try {
    console.log("Seeding database");

    await db.delete(schema.challengeProgress);
    await db.delete(schema.challengeOptions);
    await db.delete(schema.challenges);
    await db.delete(schema.lessons);
    await db.delete(schema.units);
    await db.delete(schema.userProgress);
    await db.delete(schema.courses);

    await db.insert(schema.courses).values(courses);

    let unitId = 1;
    let lessonId = 1;

    for (const course of courses) {
      const units = content[course.id];

      for (let u = 0; u < units.length; u++) {
        await db.insert(schema.units).values({
          id: unitId,
          courseId: course.id,
          title: units[u].title,
          description: units[u].description,
          order: u + 1,
        });

        const lessonRows = units[u].lessons.map((title, i) => ({
          id: lessonId + i,
          unitId,
          order: i + 1,
          title,
        }));

        await db.insert(schema.lessons).values(lessonRows);

        lessonId += lessonRows.length;
        unitId += 1;
      }
    }

   
    await db.insert(schema.challenges).values([
      { id: 1, lessonId: 1, type: "SELECT", order: 1, question: 'Which one of these is "the man"?' },
      { id: 2, lessonId: 1, type: "ASSIST", order: 2, question: '"the man"' },
      { id: 3, lessonId: 1, type: "SELECT", order: 3, question: 'Which one of these is "the robot"?' },
    ]);

    await db.insert(schema.challengeOptions).values([
      // challenge 1 (SELECT)
      { challengeId: 1, imageSrc: "/man.svg", correct: true, text: "el hombre", audioSrc: "/es_man.mp3" },
      { challengeId: 1, imageSrc: "/woman.svg", correct: false, text: "la mujer", audioSrc: "/es_woman.mp3" },
      { challengeId: 1, imageSrc: "/robot.svg", correct: false, text: "el robot", audioSrc: "/es_robot.mp3" },
      // challenge 2 (ASSIST)
      { challengeId: 2, correct: true, text: "el hombre", audioSrc: "/es_man.mp3" },
      { challengeId: 2, correct: false, text: "la mujer", audioSrc: "/es_woman.mp3" },
      { challengeId: 2, correct: false, text: "el robot", audioSrc: "/es_robot.mp3" },
      // challenge 3 (SELECT)
      { challengeId: 3, imageSrc: "/man.svg", correct: false, text: "el hombre", audioSrc: "/es_man.mp3" },
      { challengeId: 3, imageSrc: "/woman.svg", correct: false, text: "la mujer", audioSrc: "/es_woman.mp3" },
      { challengeId: 3, imageSrc: "/robot.svg", correct: true, text: "el robot", audioSrc: "/es_robot.mp3" },
    ]);

    console.log("Seeding finished");
  } catch (error) {
    console.error(error);
    throw new Error("Failed to seed the database");
  }
};

main();