/**
 * PyLearn — Exercise Runner
 * Loads exercise data, sends user code + test cases to Pyodide,
 * and displays per-test pass/fail results.
 *
 * Depends on: terminal.js (window.PyLearnTerminal)
 */

(function () {
  "use strict";

  // ── Helpers ───────────────────────────────────────────────────────────────

  function el(id) { return document.getElementById(id); }

  function renderResults(exerciseId, testResults) {
    const container = el(`results-${exerciseId}`);
    if (!container) return;

    container.innerHTML = "";

    const allPassed = testResults.every((r) => r.passed);

    testResults.forEach((r) => {
      const div = document.createElement("div");
      div.className = `test-case ${r.passed ? "pass" : "fail"}`;
      div.innerHTML = `
        <span class="icon">${r.passed ? "✅" : "❌"}</span>
        <span class="description">${escapeHtml(r.description)}</span>
        ${r.error ? `<span class="error-msg text-muted"> — ${escapeHtml(r.error)}</span>` : ""}
      `;
      container.appendChild(div);
    });

    // Update status badge on exercise header
    const statusEl = el(`status-${exerciseId}`);
    if (statusEl) {
      statusEl.textContent = allPassed ? "✅" : "❌";
    }

    return allPassed;
  }

  // ── Run a single exercise ─────────────────────────────────────────────────

  async function runExercise(exerciseId, testCasesJson) {
    const codeEl = el(`code-${exerciseId}`);
    if (!codeEl) return;

    const userCode = codeEl.value;

    // Parse test cases (may be a JSON string or already an array)
    let testCases;
    try {
      testCases = typeof testCasesJson === "string"
        ? JSON.parse(testCasesJson)
        : testCasesJson;
    } catch (e) {
      console.error("Failed to parse test cases:", e);
      return;
    }

    // Wait for Pyodide
    if (!window.PyLearnTerminal || !window.PyLearnTerminal.isReady()) {
      alert("Python is still loading — please wait a moment and try again.");
      return;
    }

    const btn = document.querySelector(`.run-exercise-btn[data-exercise-id="${exerciseId}"]`);
    if (btn) { btn.disabled = true; btn.textContent = "⏳ Running…"; }

    const testResults = [];

    for (const tc of testCases) {
      // Combine user code + test assertion in one execution context
      const combinedCode = `${userCode}\n\n${tc.test_code}`;

      const { error } = await window.PyLearnTerminal.runCodeSilent(combinedCode);

      testResults.push({
        id:          tc.id,
        description: tc.description,
        passed:      !error,
        error:       error || null,
      });
    }

    const allPassed = renderResults(exerciseId, testResults);

    // Persist progress via Django session
    if (allPassed) {
      await markProgress(exerciseId);
    }

    if (btn) {
      btn.disabled = false;
      btn.textContent = "▶ Run Tests";
    }

    return allPassed;
  }

  // ── Progress persistence ──────────────────────────────────────────────────

  async function markProgress(exerciseId) {
    try {
      const csrfToken = getCookie("csrftoken");
      await fetch("/progress/mark-complete/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-CSRFToken": csrfToken,
        },
        body: JSON.stringify({
          exercise_id:  exerciseId,
          chapter_slug: window.CHAPTER_SLUG || "",
        }),
      });
    } catch (err) {
      console.warn("Could not save progress:", err);
    }
  }

  // ── Wire up buttons ───────────────────────────────────────────────────────

  function initExerciseButtons() {
    document.querySelectorAll(".run-exercise-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const exerciseId  = btn.dataset.exerciseId;
        const testCases   = btn.dataset.testCases;
        runExercise(exerciseId, testCases);
      });
    });

    document.querySelectorAll(".hint-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const panel = el(`hints-${btn.dataset.exerciseId}`);
        if (panel) {
          panel.style.display = panel.style.display === "none" ? "block" : "none";
          btn.textContent = panel.style.display === "none" ? "💡 Hint" : "💡 Hide hints";
        }
      });
    });
  }

  // ── Utilities ─────────────────────────────────────────────────────────────

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getCookie(name) {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) return parts.pop().split(";").shift();
    return "";
  }

  // ── Init ──────────────────────────────────────────────────────────────────

  // Wait until DOM ready (script is deferred at end of body)
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initExerciseButtons);
  } else {
    initExerciseButtons();
  }

  // Expose for external use if needed
  window.PyLearnExercises = { run: runExercise };

})();
