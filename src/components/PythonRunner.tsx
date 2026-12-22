import { useState, useRef, useEffect, useCallback } from 'react';
import {
  Play,
  Square,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Loader2,
  Terminal,
  AlertTriangle,
  FlaskConical,
} from 'lucide-react';
import { ProblemTestCase } from '../types';

export interface TestCaseRunResult {
  index: number;
  passed: boolean;
  input: string;
  expected: string;
  actual: string;
  stderr: string;
  isHidden: boolean;
}

interface PythonRunnerProps {
  code: string;
  onCodeChange: (nextCode: string) => void;
  starterCode: string;
  testCases?: ProblemTestCase[];
  pyodideSupported?: boolean;
  onTestsCompleted?: (passed: boolean, passedCount: number, totalCount: number) => void;
}

const EXECUTION_TIMEOUT_MS = 5000;

export function PythonRunner({
  code,
  onCodeChange,
  starterCode,
  testCases,
  pyodideSupported = true,
  onTestsCompleted,
}: PythonRunnerProps) {
  const [stdinText, setStdinText] = useState(testCases?.[0]?.input ?? '');
  const [status, setStatus] = useState<'idle' | 'loading' | 'running' | 'error'>('idle');
  const [stdout, setStdout] = useState('');
  const [stderr, setStderr] = useState('');
  const [runtimeError, setRuntimeError] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<TestCaseRunResult[] | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const timeoutRef = useRef<number | null>(null);
  const requestIdRef = useRef(0);

  const cleanupTimeout = () => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const terminateWorker = useCallback(() => {
    cleanupTimeout();
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      terminateWorker();
    };
  }, [terminateWorker]);

  useEffect(() => {
    if (testCases && testCases.length > 0) {
      setStdinText(testCases[0].input);
    }
    setStdout('');
    setStderr('');
    setRuntimeError(null);
    setTestResults(null);
  }, [starterCode, testCases]);

  const getOrCreateWorker = () => {
    if (!workerRef.current) {
      workerRef.current = new Worker('/pyodide-worker.js');
    }
    return workerRef.current;
  };

  const stopExecution = () => {
    terminateWorker();
    setStatus('idle');
    setRuntimeError('Execution stopped by user (worker terminated and will restart on next run).');
  };

  const execute = (mode: 'run' | 'test') => {
    if (!pyodideSupported) return;
    const reqId = ++requestIdRef.current;
    setStatus('loading');
    setRuntimeError(null);
    if (mode === 'run') {
      setStdout('');
      setStderr('');
      setTestResults(null);
    } else {
      setTestResults(null);
    }

    const worker = getOrCreateWorker();

    worker.onmessage = (event) => {
      const msg = event.data;
      if (msg.id !== reqId) return;

      if (msg.type === 'status') {
        if (msg.status === 'running') {
          setStatus('running');
          cleanupTimeout();
          timeoutRef.current = window.setTimeout(() => {
            terminateWorker();
            setStatus('error');
            setRuntimeError(
              `Execution timed out after ${EXECUTION_TIMEOUT_MS / 1000}s (possible infinite loop). Worker was terminated.`
            );
          }, EXECUTION_TIMEOUT_MS);
        } else if (msg.status === 'loading') {
          setStatus('loading');
        }
        return;
      }

      cleanupTimeout();
      setStatus('idle');

      if (msg.type === 'result') {
        setStdout(msg.stdout || '');
        setStderr(msg.stderr || '');
      } else if (msg.type === 'test-result') {
        setTestResults(msg.results);
        onTestsCompleted?.(
          msg.passedCount === msg.totalCount,
          msg.passedCount,
          msg.totalCount
        );
      } else if (msg.type === 'error') {
        setStatus('error');
        setRuntimeError(msg.message || 'Python execution error.');
      }
    };

    worker.onerror = (err) => {
      cleanupTimeout();
      terminateWorker();
      setStatus('error');
      setRuntimeError(err.message || 'Web Worker error while running Python.');
    };

    worker.postMessage({
      id: reqId,
      type: mode,
      code,
      stdinText,
      testCases: mode === 'test' ? testCases ?? [] : undefined,
    });
  };

  const isBusy = status === 'loading' || status === 'running';

  return (
    <div className="space-y-3">
      {!pyodideSupported && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold">Local Python Recommended</p>
            <p className="text-amber-300/90 mt-0.5">
              This topic uses OS-level features (multiprocessing, sockets, pdb, or filesystem tools) not supported in browser Pyodide. Run it locally in VS Code or your Python interpreter.
            </p>
          </div>
        </div>
      )}

      {/* Editor Header */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-950 overflow-hidden">
        <div className="px-3.5 py-2 border-b border-zinc-800 bg-zinc-900/80 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-zinc-300 font-mono">
            <Terminal className="w-3.5 h-3.5 text-indigo-400" />
            <span>solution.py</span>
            <span className="text-[10px] text-zinc-500">(draft auto-saved)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onCodeChange(starterCode)}
              disabled={isBusy}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 disabled:opacity-50 cursor-pointer"
              title="Reset to starter code"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>

            {isBusy ? (
              <button
                type="button"
                onClick={stopExecution}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-rose-600 text-white hover:bg-rose-500 cursor-pointer"
              >
                <Square className="w-3 h-3" /> Stop
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => execute('run')}
                  disabled={!pyodideSupported}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-40 cursor-pointer"
                >
                  <Play className="w-3 h-3" /> Run Code
                </button>
                {testCases && testCases.length > 0 && (
                  <button
                    type="button"
                    onClick={() => execute('test')}
                    disabled={!pyodideSupported}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-40 cursor-pointer"
                  >
                    <FlaskConical className="w-3 h-3" /> Run {testCases.length} Tests
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        <textarea
          value={code}
          onChange={(e) => onCodeChange(e.target.value)}
          spellCheck={false}
          rows={11}
          className="w-full p-3.5 bg-zinc-950 text-zinc-100 font-mono text-xs leading-relaxed focus:outline-none resize-y"
          placeholder="# Write your Python code here..."
        />
      </div>

      {/* Custom stdin */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3 space-y-1.5">
        <label className="block text-[11px] font-medium uppercase tracking-wider text-zinc-400">
          Custom Input (stdin for Run Code)
        </label>
        <textarea
          value={stdinText}
          onChange={(e) => setStdinText(e.target.value)}
          rows={2}
          spellCheck={false}
          className="w-full px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-950 text-xs font-mono text-zinc-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          placeholder="Optional stdin lines..."
        />
      </div>

      {/* Runtime Loading / Error / Output */}
      {isBusy && (
        <div className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-2.5 text-xs text-indigo-300 flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          <span>
            {status === 'loading'
              ? 'Loading Python runtime (Pyodide) in Web Worker...'
              : 'Executing Python code in Web Worker...'}
          </span>
        </div>
      )}

      {runtimeError && (
        <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300 font-mono whitespace-pre-wrap">
          {runtimeError}
        </div>
      )}

      {(stdout || stderr) && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 space-y-2">
          {stdout && (
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                Output (stdout)
              </div>
              <pre className="text-xs font-mono text-emerald-300 whitespace-pre-wrap break-words">
                {stdout}
              </pre>
            </div>
          )}
          {stderr && (
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-rose-400 mb-1">
                Errors (stderr)
              </div>
              <pre className="text-xs font-mono text-rose-300 whitespace-pre-wrap break-words">
                {stderr}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Test Results */}
      {testResults && (
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-zinc-200">Test Case Results</span>
            <span
              className={`font-mono font-semibold ${
                testResults.every((r) => r.passed)
                  ? 'text-emerald-400'
                  : 'text-amber-400'
              }`}
            >
              {testResults.filter((r) => r.passed).length} / {testResults.length} Passed
            </span>
          </div>
          <div className="space-y-2">
            {testResults.map((r) => (
              <div
                key={r.index}
                className={`rounded-lg border p-2.5 text-xs space-y-1 ${
                  r.passed
                    ? 'border-emerald-500/30 bg-emerald-500/5'
                    : 'border-rose-500/30 bg-rose-500/5'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium flex items-center gap-1.5 text-zinc-200">
                    {r.passed ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <XCircle className="w-3.5 h-3.5 text-rose-400" />
                    )}
                    Test #{r.index} {r.isHidden ? '(Hidden)' : ''}
                  </span>
                  <span
                    className={`font-mono text-[11px] ${
                      r.passed ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {r.passed ? 'PASSED' : 'FAILED'}
                  </span>
                </div>
                {!r.isHidden && !r.passed && (
                  <div className="font-mono text-[11px] text-zinc-300 space-y-0.5 pt-1">
                    <div>Input: {JSON.stringify(r.input)}</div>
                    <div>Expected: {JSON.stringify(r.expected)}</div>
                    <div>Actual: {JSON.stringify(r.actual)}</div>
                    {r.stderr && <div className="text-rose-300">{r.stderr}</div>}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
