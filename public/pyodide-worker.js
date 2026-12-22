/* Dedicated Web Worker for client-side Python execution via Pyodide */
let pyodide = null;
let loadingPromise = null;

async function ensurePyodide() {
  if (pyodide) return pyodide;
  if (!loadingPromise) {
    loadingPromise = (async () => {
      importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.2/full/pyodide.js');
      const instance = await self.loadPyodide({
        indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.2/full/',
      });
      // Restrict network/storage APIs inside worker after runtime loads
      try {
        self.fetch = () => {
          throw new Error('Network access is disabled in the learning sandbox.');
        };
        self.XMLHttpRequest = function () {
          throw new Error('Network access is disabled in the learning sandbox.');
        };
      } catch (_) {
        // Ignore non-configurable globals
      }
      pyodide = instance;
      return pyodide;
    })();
  }
  return loadingPromise;
}

const MAX_OUTPUT_CHARS = 12000;

function truncateOutput(str) {
  if (str.length <= MAX_OUTPUT_CHARS) return { text: str, truncated: false };
  return {
    text: str.slice(0, MAX_OUTPUT_CHARS) + '\n... [Output truncated at 12,000 chars]',
    truncated: true,
  };
}

async function runSingle(py, code, stdinText) {
  py.globals.set('__user_code__', code);
  py.globals.set('__user_stdin__', stdinText || '');

  const wrapper = `
import sys, io, traceback
_stdout = io.StringIO()
_stderr = io.StringIO()
_old_out, _old_err, _old_in = sys.stdout, sys.stderr, sys.stdin
sys.stdout = _stdout
sys.stderr = _stderr
sys.stdin = io.StringIO(__user_stdin__)
_ok = True
try:
    exec(compile(__user_code__, "<solution.py>", "exec"), {"__name__": "__main__"})
except Exception:
    _ok = False
    traceback.print_exc(file=_stderr)
finally:
    sys.stdout = _old_out
    sys.stderr = _old_err
    sys.stdin = _old_in
(_ok, _stdout.getvalue(), _stderr.getvalue())
`;

  const res = await py.runPythonAsync(wrapper);
  const arr = res.toJs();
  res.destroy();
  return {
    ok: Boolean(arr[0]),
    stdout: String(arr[1] ?? ''),
    stderr: String(arr[2] ?? ''),
  };
}

self.onmessage = async (event) => {
  const { id, type, code, stdinText, testCases } = event.data;

  try {
    self.postMessage({ id, type: 'status', status: 'loading' });
    const py = await ensurePyodide();
    self.postMessage({ id, type: 'status', status: 'running' });

    if (type === 'run') {
      const result = await runSingle(py, code, stdinText);
      const out = truncateOutput(result.stdout);
      const err = truncateOutput(result.stderr);
      self.postMessage({
        id,
        type: 'result',
        ok: result.ok,
        stdout: out.text,
        stderr: err.text,
        truncated: out.truncated || err.truncated,
      });
    } else if (type === 'test') {
      const results = [];
      for (let i = 0; i < testCases.length; i++) {
        const tc = testCases[i];
        const r = await runSingle(py, code, tc.input);
        const actual = r.stdout.replace(/\r\n/g, '\n').trim();
        const expected = String(tc.expectedOutput).replace(/\r\n/g, '\n').trim();
        const passed = r.ok && actual === expected;
        results.push({
          index: i + 1,
          passed,
          input: tc.input,
          expected,
          actual: truncateOutput(actual).text,
          stderr: truncateOutput(r.stderr).text,
          isHidden: Boolean(tc.isHidden),
        });
      }
      self.postMessage({
        id,
        type: 'test-result',
        results,
        passedCount: results.filter((x) => x.passed).length,
        totalCount: results.length,
      });
    }
  } catch (err) {
    self.postMessage({
      id,
      type: 'error',
      message: err && err.message ? err.message : 'Python runtime failed to load or execute.',
    });
  }
};
