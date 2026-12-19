/* ==========================================================================
   Electromagnetics (Ch. 6 & 7) — Reusable Interactive Drill Engine
   Zero external dependencies. Works completely offline.
   ========================================================================== */

(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. MCQ Retrieval Quizzes  ([data-quiz])
     ------------------------------------------------------------------------ */
  function initQuizzes() {
    document.querySelectorAll("[data-quiz]").forEach(function (quiz) {
      var questions = quiz.querySelectorAll(".quiz-q");
      var scoreEl = quiz.querySelector(".quiz-score");
      var resetBtn = quiz.querySelector(".quiz-reset");
      var answered = 0;
      var correct = 0;

      function updateScore() {
        if (scoreEl) {
          scoreEl.textContent = "Score: " + correct + " / " + questions.length +
            (answered < questions.length ? " (" + answered + " answered)" : " — Complete!");
        }
      }

      questions.forEach(function (q) {
        var answerIdx = parseInt(q.getAttribute("data-answer"), 10);
        var opts = q.querySelectorAll(".quiz-opt");
        var exp = q.querySelector(".quiz-exp");

        opts.forEach(function (btn, idx) {
          btn.addEventListener("click", function () {
            if (q.dataset.done === "1") return;
            q.dataset.done = "1";
            answered += 1;

            opts.forEach(function (o) { o.disabled = true; });
            if (idx === answerIdx) {
              btn.classList.add("is-correct");
              correct += 1;
            } else {
              btn.classList.add("is-wrong");
              if (opts[answerIdx]) opts[answerIdx].classList.add("is-correct");
            }
            if (exp) exp.classList.add("is-shown");
            updateScore();
          });
        });
      });

      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          answered = 0;
          correct = 0;
          questions.forEach(function (q) {
            delete q.dataset.done;
            q.querySelectorAll(".quiz-opt").forEach(function (o) {
              o.disabled = false;
              o.classList.remove("is-correct", "is-wrong");
            });
            var exp = q.querySelector(".quiz-exp");
            if (exp) exp.classList.remove("is-shown");
          });
          updateScore();
        });
      }

      updateScore();
    });
  }

  /* ------------------------------------------------------------------------
     2. Numeric Answer Checkers  ([data-num-check])
     ------------------------------------------------------------------------ */
  function initNumericChecks() {
    document.querySelectorAll("[data-num-check]").forEach(function (box) {
      var input = box.querySelector("input");
      var btn = box.querySelector("button.num-btn");
      var fb = box.querySelector(".num-feedback");
      var expected = parseFloat(box.getAttribute("data-answer"));
      var tolPct = parseFloat(box.getAttribute("data-tol") || "2");
      var unit = box.getAttribute("data-unit") || "";

      function check() {
        var raw = (input.value || "").trim().replace(",", ".");
        if (!raw) {
          fb.textContent = "Enter a number.";
          fb.className = "num-feedback err";
          return;
        }
        var val = parseFloat(raw);
        if (isNaN(val)) {
          fb.textContent = "Invalid number.";
          fb.className = "num-feedback err";
          return;
        }
        var diff = Math.abs(val - expected);
        var allowed = Math.max(Math.abs(expected) * (tolPct / 100), 1e-6);
        if (diff <= allowed) {
          fb.textContent = "Correct! (" + expected + (unit ? " " + unit : "") + ")";
          fb.className = "num-feedback ok";
        } else {
          fb.textContent = "Not quite — try again or reveal steps below.";
          fb.className = "num-feedback err";
        }
      }

      if (btn) btn.addEventListener("click", check);
      if (input) {
        input.addEventListener("keydown", function (e) {
          if (e.key === "Enter") check();
        });
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Guided Step-by-Step Reveal  ([data-steps])
     ------------------------------------------------------------------------ */
  function initSteps() {
    document.querySelectorAll("[data-steps]").forEach(function (wrap) {
      var items = wrap.querySelectorAll(".step-item");
      var nextBtn = wrap.querySelector(".step-next");
      var allBtn = wrap.querySelector(".step-all");
      var resetBtn = wrap.querySelector(".step-reset");
      var shown = 0;

      function sync() {
        items.forEach(function (el, i) {
          el.classList.toggle("is-shown", i < shown);
        });
        if (nextBtn) {
          nextBtn.disabled = shown >= items.length;
          nextBtn.textContent = shown >= items.length
            ? "All Steps Shown"
            : "Show Next Step (" + shown + "/" + items.length + ")";
        }
      }

      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          if (shown < items.length) {
            shown += 1;
            sync();
          }
        });
      }
      if (allBtn) {
        allBtn.addEventListener("click", function () {
          shown = items.length;
          sync();
        });
      }
      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          shown = 0;
          sync();
        });
      }

      sync();
    });
  }

  /* ------------------------------------------------------------------------
     4. Active-Recall Flashcards  ([data-flashcards])
     ------------------------------------------------------------------------ */
  function initFlashcards() {
    document.querySelectorAll("[data-flashcards]").forEach(function (deck) {
      var cards = deck.querySelectorAll(".fc-card");
      var statusEl = deck.querySelector(".fc-status");
      var missedBtn = deck.querySelector(".fc-filter-missed");
      var resetBtn = deck.querySelector(".fc-reset");
      var filterMissed = false;

      function updateStatus() {
        var got = 0;
        var missed = 0;
        cards.forEach(function (c) {
          if (c.classList.contains("is-got")) got += 1;
          if (c.classList.contains("is-missed")) missed += 1;
          if (filterMissed) {
            c.classList.toggle("is-hidden", !c.classList.contains("is-missed"));
          } else {
            c.classList.remove("is-hidden");
          }
        });
        if (statusEl) {
          statusEl.textContent = "Got: " + got + " | Missed: " + missed + " / " + cards.length;
        }
        if (missedBtn) {
          missedBtn.textContent = filterMissed ? "Show All Cards" : "Drill Missed Only (" + missed + ")";
        }
      }

      cards.forEach(function (card) {
        card.addEventListener("click", function (e) {
          if (e.target.closest(".fc-actions")) return;
          card.classList.toggle("is-flipped");
        });
        var gotBtn = card.querySelector(".fc-got");
        var missBtn = card.querySelector(".fc-miss");
        if (gotBtn) {
          gotBtn.addEventListener("click", function (e) {
            e.stopPropagation();
            card.classList.add("is-got");
            card.classList.remove("is-missed");
            updateStatus();
          });
        }
        if (missBtn) {
          missBtn.addEventListener("click", function (e) {
            e.stopPropagation();
            card.classList.add("is-missed");
            card.classList.remove("is-got");
            updateStatus();
          });
        }
      });

      if (missedBtn) {
        missedBtn.addEventListener("click", function () {
          filterMissed = !filterMissed;
          updateStatus();
        });
      }

      if (resetBtn) {
        resetBtn.addEventListener("click", function () {
          filterMissed = false;
          cards.forEach(function (c) {
            c.classList.remove("is-flipped", "is-got", "is-missed", "is-hidden");
          });
          updateStatus();
        });
      }

      updateStatus();
    });
  }

  /* ------------------------------------------------------------------------
     5. Cheat-Sheet Blank-Out Memory Mode  (#toggle-memory-mode)
     ------------------------------------------------------------------------ */
  function initMemoryMode() {
    var toggle = document.getElementById("toggle-memory-mode");
    var revealAll = document.getElementById("reveal-all-memory");
    if (!toggle) return;

    toggle.addEventListener("click", function () {
      var on = document.body.classList.toggle("memory-mode");
      toggle.classList.toggle("is-active", on);
      toggle.textContent = on ? "Exit Memory Mode" : "Closed-Book Memory Mode";
      if (on) {
        document.querySelectorAll(".formula-hide").forEach(function (el) {
          el.classList.remove("is-revealed");
        });
      }
      if (revealAll) revealAll.style.display = on ? "inline-flex" : "none";
    });

    if (revealAll) {
      revealAll.addEventListener("click", function () {
        document.querySelectorAll(".formula-hide").forEach(function (el) {
          el.classList.add("is-revealed");
        });
      });
    }

    document.querySelectorAll(".formula-hide").forEach(function (el) {
      el.addEventListener("click", function () {
        if (document.body.classList.contains("memory-mode")) {
          el.classList.add("is-revealed");
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initQuizzes();
    initNumericChecks();
    initSteps();
    initFlashcards();
    initMemoryMode();
  });
})();
