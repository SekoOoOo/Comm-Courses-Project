# 06: Telecommunication dedicated timed Exam lessons

**What to build:** Create one dedicated timed exam lesson per distinct Telecommunication Midterm and Final (`Midterm B58`, `Midterm B59`, `Final B58`, `Final B59`, plus any genuinely distinct older finals from `Telecom - Old Final Exams 2026.pdf`), with mark weights, exam timer, valid `data-refs` to Telecom lessons, zero starred cards, and complete step-by-step solutions.

**Blocked by:** 04: Telecommunication Part I lessons, 05: Telecommunication Part II lessons

**Status:** done

- [x] One HTML file per distinct Midterm/Final exam under `courses/telecommunication/lessons/`
- [x] Every exam card has `id`, `data-q`, `data-marks`, `data-refs` pointing to valid Telecom lesson `navLabel`s, and zero starred cards
- [x] All exam lessons registered in `COURSES_REGISTRY` (`isExam: true`)
- [x] `npm test` passes with 0 errors
