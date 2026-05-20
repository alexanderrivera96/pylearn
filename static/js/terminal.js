/**
 * PyLearn — Pyodide Terminal
 * Initialises Pyodide and provides a browser-based Python REPL.
 */

(function () {
  "use strict";

  // ── DOM refs ─────────────────────────────────────────────────────────────
  const outputEl   = document.getElementById("terminal-output");
  const inputEl    = document.getElementById("terminal-input");
  const runBtn     = document.getElementById("terminal-run-btn");
  const clearBtn   = document.getElementById("terminal-clear-btn");
  const statusEl   = document.getElementById("terminal-status");

  // ── State ─────────────────────────────────────────────────────────────────
  let pyodide = null;
  let isReady = false;

  // ── Helpers ───────────────────────────────────────────────────────────────

  function setStatus(state, text) {
    const dot  = statusEl.querySelector(".status-dot");
    const span = statusEl.querySelector(".status-text");
    dot.className   = `status-dot ${state}`;
    span.textContent = text;
  }

  function appendOutput(text, cls = "") {
    const line = document.createElement("div");
    line.className = `terminal-line ${cls}`;
    line.textContent = text;
    outputEl.appendChild(line);
    outputEl.scrollTop = outputEl.scrollHeight;
  }

  function appendHTML(html) {
    const div = document.createElement("div");
    div.className = "terminal-line";
    div.innerHTML = html;
    outputEl.appendChild(div);
    outputEl.scrollTop = outputEl.scrollHeight;
  }

  function clearOutput() {
    outputEl.innerHTML = "";
  }

  // ── Pyodide boot ──────────────────────────────────────────────────────────

  async function bootPyodide() {
    setStatus("loading", "Loading Pyodide…");
    try {
      pyodide = await loadPyodide({
        indexURL: "https://cdn.jsdelivr.net/pyodide/v0.25.1/full/",
      });

      // Redirect Python stdout/stderr into our output element
      pyodide.setStdout({
        batched: (text) => appendOutput(text, "stdout"),
      });
      pyodide.setStderr({
        batched: (text) => appendOutput(text, "stderr error"),
      });

      isReady = true;
      inputEl.disabled = false;
      runBtn.disabled  = false;
      inputEl.focus();
      setStatus("ready", "Ready");
    } catch (err) {
      setStatus("error", "Failed to load");
      appendOutput(`Error loading Pyodide: ${err.message}`, "error");
    }
  }

  // ── Run code ──────────────────────────────────────────────────────────────

  async function runCode(code) {
    if (!isReady || !code.trim()) return;

    // Echo the input
    appendHTML(
      `<span class="prompt">&gt;&gt;&gt;</span> <span class="user-input">${escapeHtml(code.trim())}</span>`
    );

    runBtn.disabled = true;
    setStatus("running", "Running…");

    try {
      const result = await pyodide.runPythonAsync(code);
      if (result !== undefined && result !== null) {
        appendOutput(String(result), "result");
      }
    } catch (err) {
      appendOutput(err.message, "error");
    } finally {
      runBtn.disabled = false;
      setStatus("ready", "Ready");
    }
  }

  // ── Public API (used by exercise runner) ──────────────────────────────────

  window.PyLearnTerminal = {
    /**
     * Run arbitrary Python code and return { stdout, stderr, result, error }.
     * Used by the exercise runner to execute user code + test cases.
     */
    runCodeSilent: async function (code) {
      if (!isReady) throw new Error("Pyodide not ready");

      let stdout = "";
      let stderr = "";

      const origOut = pyodide.setStdout({ batched: (t) => { stdout += t + "\n"; } });
      const origErr = pyodide.setStderr({ batched: (t) => { stderr += t + "\n"; } });

      let result = null;
      let error  = null;

      try {
        result = await pyodide.runPythonAsync(code);
      } catch (err) {
        error = err.message;
      } finally {
        // Restore original stdout/stderr
        pyodide.setStdout({ batched: (text) => appendOutput(text, "stdout") });
        pyodide.setStderr({ batched: (text) => appendOutput(text, "stderr error") });
      }

      return { stdout, stderr, result, error };
    },

    isReady: () => isReady,
  };

  // ── Events ────────────────────────────────────────────────────────────────

  runBtn.addEventListener("click", () => {
    runCode(inputEl.value);
  });

  clearBtn.addEventListener("click", clearOutput);

  inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.shiftKey) {
      e.preventDefault();
      runCode(inputEl.value);
    }
  });

  // ── Utilities ─────────────────────────────────────────────────────────────

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // ── Boot ──────────────────────────────────────────────────────────────────

  bootPyodide();

})();
