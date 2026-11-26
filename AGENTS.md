# Project Architecture

- Keep grade-specific curriculum in `src/lib/curriculum.ts` and its translated subject, chapter, topic, and lesson text in an adjacent static locale module; bundled translations keep offline lessons deterministic.