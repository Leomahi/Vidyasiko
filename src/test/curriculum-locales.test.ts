import { describe, expect, it } from "vitest";
import { CURRICULUM, CURRICULUM_SUBJECTS } from "@/lib/curriculum";
import {
  curriculumLocaleText,
  getCurriculumCopy,
  getCurriculumText,
} from "@/lib/curriculumLocales";
import { Language } from "@/lib/translations";

const indianLanguages: Exclude<Language, "en">[] = ["hi", "ta", "te", "kn", "ml", "mr"];

describe("grade-based STEM lesson translations", () => {
  it("keeps the Learn curriculum limited to STEM subjects", () => {
    expect(CURRICULUM_SUBJECTS.map((subject) => subject.id)).toEqual([
      "physics",
      "chemistry",
      "biology",
      "maths",
      "cs",
    ]);
  });

  it("includes a stored title and concept for every topic in all six Indian languages", () => {
    const topics = Object.values(CURRICULUM)
      .flatMap((grades) => Object.values(grades))
      .flatMap((chapters) => chapters.flatMap((chapter) => chapter.topics));

    expect(topics).toHaveLength(210);

    for (const language of indianLanguages) {
      for (const topic of topics) {
        const titleKey = `topic:${topic.id}:name`;
        const conceptKey = `topic:${topic.id}:concept`;
        expect(curriculumLocaleText[language][titleKey]).toBeTruthy();
        expect(curriculumLocaleText[language][conceptKey]).toBeTruthy();
      }
    }
  });

  it("renders a prose lesson in the selected Indian language", () => {
    const topic = "plants6-photo";
    const englishConcept = "Plants make glucose using sunlight, water and CO₂, releasing oxygen.";

    for (const language of indianLanguages) {
      expect(getCurriculumText(`topic:${topic}:concept`, language, englishConcept)).not.toBe(
        englishConcept,
      );
    }
  });

  it("changes lesson-screen labels with the selected language", () => {
    expect(getCurriculumCopy("hi").pageTitle).not.toBe(getCurriculumCopy("en").pageTitle);
    expect(getCurriculumCopy("ta").takeQuiz).not.toBe(getCurriculumCopy("en").takeQuiz);
  });
});