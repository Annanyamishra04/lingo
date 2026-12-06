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

// 10 units, har unit ke 4 lessons (sab languages ke liye same)
const topics = [
  { description: "Say hello and introduce yourself", lessons: ["Hello & goodbye", "Introduce yourself", "Polite words", "Small talk"] },
  { description: "Talk about people and family", lessons: ["Family members", "Friends", "Describe people", "Ages"] },
  { description: "Numbers and counting", lessons: ["Numbers 1-10", "Numbers 11-100", "Telling the time", "Prices"] },
  { description: "Food and drinks", lessons: ["Fruits", "Vegetables", "Drinks", "Breakfast"] },
  { description: "Order at a restaurant", lessons: ["At the cafe", "Ordering a meal", "Asking for the bill", "Likes & dislikes"] },
  { description: "Colors, shapes and clothes", lessons: ["Colors", "Clothes", "Shopping", "Sizes"] },
  { description: "Animals and nature", lessons: ["Pets", "Wild animals", "Weather", "Seasons"] },
  { description: "Home and daily life", lessons: ["Rooms", "Furniture", "Daily routine", "Chores"] },
  { description: "Travel and directions", lessons: ["At the airport", "Transport", "Asking directions", "At the hotel"] },
  { description: "Work, school and hobbies", lessons: ["Jobs", "At school", "Hobbies", "Days & months"] },
];

// har language mein 3 words: man, woman, robot
const vocab: Record<
  number,
  { prefix: string; man: string; woman: string; robot: string }
> = {
  1: { prefix: "es", man: "el hombre", woman: "la mujer", robot: "el robot" },
  2: { prefix: "fr", man: "l'homme", woman: "la femme", robot: "le robot" },
  3: { prefix: "hr", man: "muškarac", woman: "žena", robot: "robot" },
  4: { prefix: "it", man: "l'uomo", woman: "la donna", robot: "il robot" },
  5: { prefix: "jp", man: "おとこのひと", woman: "おんなのひと", robot: "ロボット" },
};

const main = async () => {
  try {
    console.log("Seeding database");

    // pehle child tables, phir parent
    await db.delete(schema.challengeProgress);
    await db.delete(schema.challengeOptions);
    await db.delete(schema.challenges);
    await db.delete(schema.lessons);
    await db.delete(schema.units);
    await db.delete(schema.userProgress);
    await db.delete(schema.courses);

    await db.insert(schema.courses).values(courses);

    // units aur lessons
    const unitRows: (typeof schema.units.$inferInsert)[] = [];
    const lessonRows: (typeof schema.lessons.$inferInsert)[] = [];

    let unitId = 1;
    let lessonId = 1;

    for (const course of courses) {
      topics.forEach((topic, u) => {
        unitRows.push({
          id: unitId,
          courseId: course.id,
          title: `Unit ${u + 1}`,
          description: topic.description,
          order: u + 1,
        });

        topic.lessons.forEach((title, i) => {
          lessonRows.push({
            id: lessonId,
            unitId,
            order: i + 1,
            title,
          });
          lessonId += 1;
        });

        unitId += 1;
      });
    }

    await db.insert(schema.units).values(unitRows);
    await db.insert(schema.lessons).values(lessonRows);

    // challenges: har language ke Unit 1, lesson 1 ke liye
    const challengeRows: (typeof schema.challenges.$inferInsert)[] = [];
    const optionRows: (typeof schema.challengeOptions.$inferInsert)[] = [];

    const lessonsPerCourse = topics.reduce((sum, t) => sum + t.lessons.length, 0);
    let challengeId = 1;

    for (const course of courses) {
      const firstLessonId = (course.id - 1) * lessonsPerCourse + 1;
      const v = vocab[course.id];

      const items = [
        { type: "SELECT" as const, question: 'Which one of these is "the man"?', answer: "man" },
        { type: "ASSIST" as const, question: '"the man"', answer: "man" },
        { type: "SELECT" as const, question: 'Which one of these is "the robot"?', answer: "robot" },
      ];

      items.forEach((item, i) => {
        challengeRows.push({
          id: challengeId,
          lessonId: firstLessonId,
          type: item.type,
          order: i + 1,
          question: item.question,
        });

        const options = [
          { key: "man", text: v.man, image: "/man.svg" },
          { key: "woman", text: v.woman, image: "/woman.svg" },
          { key: "robot", text: v.robot, image: "/robot.svg" },
        ];

        options.forEach((opt) => {
          optionRows.push({
            challengeId,
            text: opt.text,
            correct: opt.key === item.answer,
            imageSrc: item.type === "SELECT" ? opt.image : null,
            audioSrc: `/${v.prefix}_${opt.key}.mp3`,
          });
        });

        challengeId += 1;
      });
    }

    await db.insert(schema.challenges).values(challengeRows);
    await db.insert(schema.challengeOptions).values(optionRows);

    console.log("Seeding finished");
  } catch (error) {
    console.error(error);
    throw new Error("Failed to seed the database");
  }
};

main();