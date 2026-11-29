import { useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Gamepad2,
  HelpCircle,
  Lightbulb,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import LanguageSelector from "@/components/LanguageSelector";
import {
  CURRICULUM_SUBJECTS,
  CurriculumSubject,
  Chapter,
  Topic,
  getChaptersFor,
} from "@/lib/curriculum";
import { Grade, QuizQuestion } from "@/lib/data";
import { Language } from "@/lib/translations";
import {
  getCurriculumCopy,
  getCurriculumText,
} from "@/lib/curriculumLocales";
import QuizGame from "@/components/QuizGame";
import OriginalGameShell from "@/games/engine/OriginalGameShell";

interface Props {
  grade: Grade;
  language: Language;
  onLanguageChange: (language: Language) => void;
  quizQuestions: QuizQuestion[];
  onBack: () => void;
  onQuizComplete: (xpEarned: number, correctCount: number, subjectId: string) => void;
  onGameComplete: (xpEarned: number) => void;
}

type Mode = "browse" | "quiz" | "game";

function formatCopy(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    values[key] === undefined ? match : String(values[key]),
  );
}

export default function CurriculumBrowser({
  grade,
  language,
  onLanguageChange,
  quizQuestions,
  onBack,
  onQuizComplete,
  onGameComplete,
}: Props) {
  const [subject, setSubject] = useState<CurriculumSubject | null>(null);
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [mode, setMode] = useState<Mode>("browse");
  const [showRecallAnswer, setShowRecallAnswer] = useState(false);
  const copy = getCurriculumCopy(language);
  const localized = (key: string, fallback: string) =>
    getCurriculumText(key, language, fallback);
  const subjectName = (item: CurriculumSubject) =>
    localized(`subject:${item.id}`, item.name);
  const chapterName = (item: Chapter) =>
    localized(`chapter:${item.id}`, item.name);
  const topicName = (item: Topic) =>
    localized(`topic:${item.id}:name`, item.name);
  const topicConcept = (item: Topic) =>
    localized(`topic:${item.id}:concept`, item.concept);

  if (mode === "quiz" && subject && topic) {
    const pool = quizQuestions.filter((question) => question.subject === subject.quizSubjectId);
    const questions = pool.length ? pool : quizQuestions;

    return (
      <div className="min-h-screen px-4 py-6 md:px-8 md:py-8">
        <QuizGame
          questions={questions}
          language={language}
          subjectName={`${subjectName(subject)} · ${topicName(topic)}`}
          onBack={() => setMode("browse")}
          onComplete={(xp, correct) => {
            onQuizComplete(xp, correct, subject.quizSubjectId);
            setMode("browse");
          }}
        />
      </div>
    );
  }

  if (mode === "game" && subject && topic) {
    return (
      <OriginalGameShell
        title={`${subjectName(subject)} · ${topicName(topic)}`}
        emoji={subject.icon}
        subject={subject.gameSubject}
        grade={grade}
        onBack={() => setMode("browse")}
        onComplete={(xp) => {
          onGameComplete(xp);
          setMode("browse");
        }}
      />
    );
  }

  if (subject && chapter && topic) {
    const title = topicName(topic);
    const concept = topicConcept(topic);

    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-5 pb-24 md:px-8 md:py-8">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            onClick={() => {
              setTopic(null);
              setShowRecallAnswer(false);
            }}
            className="-ml-3"
          >
            <ArrowLeft aria-hidden="true" />
            {copy.backToTopics}
          </Button>
          <LanguageSelector language={language} onChange={onLanguageChange} />
        </div>

        <header className="mb-8 flex items-start gap-4 border-b border-border pb-6">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-muted text-2xl" aria-hidden="true">
            {subject.icon}
          </span>
          <div className="min-w-0">
            <p className="mb-1 text-sm text-muted-foreground">
              {subjectName(subject)} · {chapterName(chapter)} · {formatCopy(copy.gradeLabel, { grade })}
            </p>
            <h1 className="break-words text-2xl font-bold leading-tight md:text-3xl">{title}</h1>
          </div>
        </header>

        <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1fr)_17rem]">
          <section className="min-w-0" aria-labelledby="lesson-heading">
            <div className="flex items-start gap-3">
              <BookOpen className="mt-1 size-5 shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {copy.lessonLabel}
                </p>
                <h2 id="lesson-heading" className="sr-only">{title}</h2>
                <p className="text-base leading-8 text-foreground md:text-lg">{concept}</p>
              </div>
            </div>

            <div className="mt-8 border-t border-border pt-5">
              <div className="flex items-center gap-2">
                <Lightbulb className="size-4 text-secondary" aria-hidden="true" />
                <h2 className="font-semibold">{copy.recallTitle}</h2>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{copy.recallPrompt}</p>
              <Button
                variant="outline"
                onClick={() => setShowRecallAnswer((visible) => !visible)}
                aria-expanded={showRecallAnswer}
                className="mt-4 h-auto min-h-10 max-w-full whitespace-normal text-left"
              >
                <Check aria-hidden="true" />
                {showRecallAnswer ? copy.hideAnswer : copy.showAnswer}
              </Button>
              {showRecallAnswer && (
                <p className="mt-4 border-l-2 border-primary pl-4 pr-16 text-sm leading-7 text-foreground lg:pr-0">
                  <span className="mb-1 block font-semibold">{copy.answerLabel}</span>
                  {concept}
                </p>
              )}
            </div>
          </section>

          <aside className="min-w-0 border-t border-border pr-16 pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pr-0 lg:pt-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {formatCopy(copy.gradeLabel, { grade })}
            </p>
            <div className="mt-4 grid gap-3">
              <Button onClick={() => setMode("quiz")} className="w-full justify-start">
                <HelpCircle aria-hidden="true" />
                {copy.takeQuiz}
              </Button>
              <Button
                variant="outline"
                onClick={() => setMode("game")}
                className="w-full justify-start"
              >
                <Gamepad2 aria-hidden="true" />
                {copy.playGame}
              </Button>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  if (subject && chapter) {
    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-5 md:px-8 md:py-8">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Button variant="ghost" onClick={() => setChapter(null)} className="-ml-3">
            <ArrowLeft aria-hidden="true" />
            {copy.backToChapters}
          </Button>
          <LanguageSelector language={language} onChange={onLanguageChange} />
        </div>
        <header className="mb-6 flex items-start gap-4 border-b border-border pb-5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-muted text-2xl" aria-hidden="true">
            {subject.icon}
          </span>
          <div className="min-w-0">
            <p className="mb-1 text-sm text-muted-foreground">
              {subjectName(subject)} · {formatCopy(copy.gradeLabel, { grade })}
            </p>
            <h1 className="break-words text-2xl font-bold leading-tight md:text-3xl">
              {chapterName(chapter)}
            </h1>
          </div>
        </header>

        {chapter.topics.length === 0 ? (
          <p className="py-8 text-muted-foreground">{copy.emptyTopics}</p>
        ) : (
          <div className="divide-y divide-border border-y border-border">
            {chapter.topics.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.035 }}
              >
                <Button
                  variant="ghost"
                  onClick={() => {
                    setTopic(item);
                    setShowRecallAnswer(false);
                  }}
                  className="h-auto w-full justify-between gap-4 rounded-none px-3 py-4 text-left whitespace-normal"
                >
                  <span className="min-w-0">
                    <span className="block break-words text-base font-semibold">{topicName(item)}</span>
                    <span className="mt-1 block line-clamp-2 text-sm font-normal leading-6 text-muted-foreground">
                      {topicConcept(item)}
                    </span>
                  </span>
                  <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                </Button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (subject) {
    const chapters = getChaptersFor(subject.id, grade);

    return (
      <div className="mx-auto w-full max-w-5xl px-4 py-5 md:px-8 md:py-8">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Button variant="ghost" onClick={() => setSubject(null)} className="-ml-3">
            <ArrowLeft aria-hidden="true" />
            {copy.backToSubjects}
          </Button>
          <LanguageSelector language={language} onChange={onLanguageChange} />
        </div>
        <header className="mb-6 flex items-start gap-4 border-b border-border pb-5">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-md bg-muted text-2xl" aria-hidden="true">
            {subject.icon}
          </span>
          <div className="min-w-0">
            <p className="mb-1 text-sm text-muted-foreground">
              {formatCopy(copy.gradeLabel, { grade })}
            </p>
            <h1 className="break-words text-2xl font-bold leading-tight md:text-3xl">
              {subjectName(subject)}
            </h1>
          </div>
        </header>

        {chapters.length === 0 ? (
          <p className="py-8 text-muted-foreground">{copy.noChapters}</p>
        ) : (
          <div className="divide-y divide-border border-y border-border">
            {chapters.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.035 }}
              >
                <Button
                  variant="ghost"
                  onClick={() => setChapter(item)}
                  className="h-auto w-full justify-between gap-4 rounded-none px-3 py-4 text-left whitespace-normal"
                >
                  <span className="min-w-0">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {formatCopy(copy.chapterLabel, { number: index + 1 })}
                    </span>
                    <span className="block break-words text-base font-semibold">{chapterName(item)}</span>
                    <span className="mt-1 block text-sm font-normal text-muted-foreground">
                      {formatCopy(copy.topicCount, { count: item.topics.length })}
                    </span>
                  </span>
                  <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
                </Button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-5 md:px-8 md:py-8">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
        <div className="flex min-w-0 items-start gap-3">
          <Button variant="ghost" onClick={onBack} className="-ml-3 shrink-0">
            <ArrowLeft aria-hidden="true" />
            {copy.back}
          </Button>
          <div className="min-w-0">
            <h1 className="break-words text-2xl font-bold leading-tight md:text-3xl">
              {copy.pageTitle}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {formatCopy(copy.pageSubtitle, { grade })}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <LanguageSelector language={language} onChange={onLanguageChange} />
          <span className="rounded-md bg-muted px-3 py-2 text-sm font-semibold">
            {formatCopy(copy.gradeLabel, { grade })}
          </span>
        </div>
      </header>

      <section aria-labelledby="subject-picker-heading">
        <h2 id="subject-picker-heading" className="mb-3 text-sm font-semibold">
          {copy.chooseSubject}
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CURRICULUM_SUBJECTS.map((item, index) => {
            const count = getChaptersFor(item.id, grade).length;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.04 }}
              >
                <Button
                  variant="outline"
                  onClick={() => setSubject(item)}
                  className="h-full min-h-28 w-full justify-start rounded-md px-4 py-4 text-left whitespace-normal"
                >
                  <span className="flex min-w-0 items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-muted text-xl" aria-hidden="true">
                      {item.icon}
                    </span>
                    <span className="min-w-0">
                      <span className="block break-words text-base font-semibold leading-6">
                        {subjectName(item)}
                      </span>
                      <span className="mt-1 block text-sm font-normal text-muted-foreground">
                        {formatCopy(copy.subjectCount, { count, grade })}
                      </span>
                    </span>
                  </span>
                </Button>
              </motion.div>
            );
          })}
        </div>
      </section>
    </div>
  );
}