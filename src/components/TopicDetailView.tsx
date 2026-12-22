import { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Bookmark,
  CheckCircle2,
  RotateCw,
  Clock,
  ExternalLink,
  Lightbulb,
  AlertTriangle,
  Check,
  Eye,
  EyeOff,
  Server,
  Sparkles,
  StickyNote,
} from 'lucide-react';
import {
  CurriculumTopic,
  LearningStatus,
  TopicProgressRecord,
  PersonalNote,
  ConfidenceLevel,
} from '../types';
import { getAdjacentTopics, MODULE_BY_ID, TOPIC_BY_ID } from '../data/curriculum';
import { LevelBadge, learningStatusStyles } from './LearningStatusBadge';
import { PythonRunner } from './PythonRunner';

interface TopicDetailViewProps {
  topic: CurriculumTopic;
  progress: TopicProgressRecord;
  notes: PersonalNote[];
  onBack: () => void;
  onSelectTopic: (topicId: string) => void;
  onUpdateProgress: (topicId: string, patch: Partial<TopicProgressRecord>, title?: string) => void;
  onAddNote: (note: Omit<PersonalNote, 'id' | 'createdAt' | 'updatedAt'>) => void;
  onUpdateNote: (id: string, patch: Partial<PersonalNote>) => void;
  onOpenProblem?: (problemId: string) => void;
}

export function TopicDetailView({
  topic,
  progress,
  notes,
  onBack,
  onSelectTopic,
  onUpdateProgress,
  onAddNote,
  onUpdateNote,
}: TopicDetailViewProps) {
  const mod = MODULE_BY_ID[topic.moduleId];
  const { prev, next } = getAdjacentTopics(topic.id);

  const [sandboxCode, setSandboxCode] = useState(topic.examples[0]?.code ?? '');
  const [revealedExercises, setRevealedExercises] = useState<Record<number, boolean>>({});
  const [revealedHints, setRevealedHints] = useState<Record<number, boolean>>({});

  const topicNote = notes.find((n) => n.topicId === topic.id);
  const [noteText, setNoteText] = useState(topicNote?.content ?? '');

  useEffect(() => {
    setSandboxCode(topic.examples[0]?.code ?? '');
    setRevealedExercises({});
    setRevealedHints({});
    const existing = notes.find((n) => n.topicId === topic.id);
    setNoteText(existing?.content ?? '');
  }, [topic.id]);

  const handleSaveNote = () => {
    const trimmed = noteText.trim();
    if (!trimmed) return;
    if (topicNote) {
      onUpdateNote(topicNote.id, { content: trimmed });
    } else {
      onAddNote({
        title: `${topic.title} Notes`,
        content: trimmed,
        topicId: topic.id,
        tags: [topic.level.toLowerCase(), mod?.title ?? 'python'],
      });
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-xs font-medium text-zinc-200 hover:bg-zinc-800 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Roadmap
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!prev}
            onClick={() => prev && onSelectTopic(prev.id)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{prev ? prev.title : 'Start'}</span>
          </button>
          <button
            type="button"
            disabled={!next}
            onClick={() => next && onSelectTopic(next.id)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-zinc-800 bg-zinc-900 text-xs font-medium text-zinc-200 hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
          >
            <span className="hidden sm:inline">{next ? next.title : 'End'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Topic Header Card */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
              {mod && (
                <span className="font-mono text-indigo-400">
                  Module {mod.number}: {mod.title}
                </span>
              )}
              <LevelBadge level={topic.level} />
              <span className="inline-flex items-center gap-1 text-zinc-400 font-mono">
                <Clock className="w-3.5 h-3.5" /> ~{topic.estimatedMins}m
              </span>
            </div>
            <h2 className="text-xl font-bold text-zinc-100">{topic.title}</h2>
            {topic.prerequisites.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-400">
                <span>Prerequisites:</span>
                {topic.prerequisites.map((pid) => {
                  const pt = TOPIC_BY_ID[pid];
                  return pt ? (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => onSelectTopic(pid)}
                      className="px-2 py-0.5 rounded bg-zinc-800 text-indigo-300 hover:bg-zinc-700 cursor-pointer"
                    >
                      {pt.title}
                    </button>
                  ) : null;
                })}
              </div>
            )}
          </div>

          {/* Action Controls */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onUpdateProgress(topic.id, { bookmarked: !progress.bookmarked }, topic.title)
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                progress.bookmarked
                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                  : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:bg-zinc-800'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              {progress.bookmarked ? 'Bookmarked' : 'Bookmark'}
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateProgress(
                  topic.id,
                  {
                    status: progress.status === 'Completed' ? 'In Progress' : 'Completed',
                  },
                  topic.title
                )
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer ${
                progress.status === 'Completed'
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-indigo-600 text-white border-indigo-500 hover:bg-indigo-500'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {progress.status === 'Completed' ? 'Completed' : 'Mark Completed'}
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateProgress(
                  topic.id,
                  { status: 'Needs Revision' },
                  topic.title
                )
              }
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                progress.status === 'Needs Revision'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-zinc-950 text-zinc-300 border-zinc-800 hover:bg-zinc-800'
              }`}
            >
              <RotateCw className="w-3.5 h-3.5" /> Needs Revision
            </button>

            <select
              value={progress.status}
              onChange={(e) =>
                onUpdateProgress(
                  topic.id,
                  { status: e.target.value as LearningStatus },
                  topic.title
                )
              }
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border cursor-pointer ${
                learningStatusStyles[progress.status]
              }`}
            >
              <option value="Not Started">Not Started</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Needs Revision">Needs Revision</option>
            </select>
          </div>
        </div>

        {/* Confidence Rating */}
        <div className="flex items-center gap-2 pt-2 border-t border-zinc-800/80 text-xs">
          <span className="text-zinc-400">Confidence:</span>
          {([1, 2, 3, 4, 5] as ConfidenceLevel[]).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => onUpdateProgress(topic.id, { confidence: lvl })}
              className={`w-6 h-6 rounded-md font-mono text-xs border cursor-pointer ${
                progress.confidence === lvl
                  ? 'bg-indigo-600 text-white border-indigo-500'
                  : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 space-y-5">
          {/* Why Important & Explanations */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
            <div className="rounded-lg border border-indigo-500/30 bg-indigo-500/10 p-3.5 text-xs text-indigo-200 space-y-1">
              <div className="font-semibold flex items-center gap-1.5 text-indigo-300">
                <Sparkles className="w-3.5 h-3.5" /> Why This Topic Matters
              </div>
              <p className="leading-relaxed">{topic.whyImportant}</p>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-zinc-100">Simple Explanation</h3>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {topic.simpleExplanation}
              </p>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-zinc-100">Detailed Explanation</h3>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {topic.detailedExplanation}
              </p>
            </div>

            <div className="space-y-1.5">
              <h3 className="text-sm font-semibold text-zinc-100">Syntax</h3>
              <pre className="p-3.5 rounded-lg bg-zinc-950/90 border border-zinc-800 text-xs font-mono text-zinc-100 overflow-x-auto">
                <code>{topic.syntax}</code>
              </pre>
            </div>
          </div>

          {/* Code Examples */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
            <h3 className="text-sm font-semibold text-zinc-100">Python Code Examples</h3>
            {topic.examples.map((ex, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-zinc-200">{ex.title}</span>
                  <button
                    type="button"
                    onClick={() => setSandboxCode(ex.code)}
                    className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 hover:bg-indigo-500/25 cursor-pointer"
                  >
                    Load in Sandbox
                  </button>
                </div>
                <pre className="p-3 rounded-lg bg-zinc-950/90 border border-zinc-800 text-xs font-mono text-zinc-100 overflow-x-auto">
                  <code>{ex.code}</code>
                </pre>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-2.5">
                    <div className="text-[11px] font-semibold uppercase text-zinc-400 mb-1">
                      Step-by-Step Execution
                    </div>
                    <ul className="list-disc list-inside space-y-1 text-zinc-300">
                      {ex.executionSteps.map((s, sIdx) => (
                        <li key={sIdx}>{s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-lg border border-zinc-800 bg-zinc-900/70 p-2.5">
                    <div className="text-[11px] font-semibold uppercase text-zinc-400 mb-1">
                      Expected Output
                    </div>
                    <pre className="font-mono text-emerald-300 whitespace-pre-wrap">
                      {ex.expectedOutput}
                    </pre>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Dry Run Table (when available) */}
          {topic.dryRun && topic.dryRun.length > 0 && (
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-3">
              <h3 className="text-sm font-semibold text-zinc-100">Dry-Run Execution Trace</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-800 text-zinc-400">
                      <th className="py-2 pr-3 font-medium">Step</th>
                      <th className="py-2 pr-3 font-medium">Variable State</th>
                      <th className="py-2 font-medium">Explanation</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/70">
                    {topic.dryRun.map((row) => (
                      <tr key={row.step}>
                        <td className="py-2 pr-3 font-mono text-indigo-400">#{row.step}</td>
                        <td className="py-2 pr-3 font-mono text-zinc-200">{row.state}</td>
                        <td className="py-2 text-zinc-300">{row.explanation}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Interactive Python Sandbox */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-zinc-100">
              Try It Yourself (Browser Python Sandbox)
            </h3>
            <PythonRunner
              code={sandboxCode}
              onCodeChange={setSandboxCode}
              starterCode={topic.examples[0]?.code ?? ''}
              pyodideSupported={topic.pyodideSupported ?? true}
            />
          </div>

          {/* Exercises */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-3">
            <h3 className="text-sm font-semibold text-zinc-100">Coding Exercises</h3>
            {topic.exercises.map((ex, idx) => (
              <div
                key={idx}
                className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-4 space-y-2.5"
              >
                <div className="text-xs font-semibold text-zinc-100">{ex.title}</div>
                <p className="text-xs text-zinc-300">{ex.prompt}</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedHints((p) => ({ ...p, [idx]: !p[idx] }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border border-zinc-700 bg-zinc-900 text-amber-300 hover:bg-zinc-800 cursor-pointer"
                  >
                    <Lightbulb className="w-3 h-3" />
                    {revealedHints[idx] ? 'Hide Hint' : 'Show Hint'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedExercises((p) => ({ ...p, [idx]: !p[idx] }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium border border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800 cursor-pointer"
                  >
                    {revealedExercises[idx] ? (
                      <>
                        <EyeOff className="w-3 h-3" /> Hide Solution
                      </>
                    ) : (
                      <>
                        <Eye className="w-3 h-3" /> Reveal Solution
                      </>
                    )}
                  </button>
                </div>
                {revealedHints[idx] && (
                  <div className="text-xs text-amber-200 bg-amber-500/10 border border-amber-500/30 rounded-lg p-2.5">
                    Hint: {ex.hint}
                  </div>
                )}
                {revealedExercises[idx] && (
                  <pre className="p-3 rounded-lg bg-zinc-950/90 border border-zinc-800 text-xs font-mono text-emerald-300 overflow-x-auto">
                    <code>{ex.solution}</code>
                  </pre>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Sidebar Column */}
        <div className="space-y-5">
          {/* Real-world & Backend Use Cases */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Real-World & Backend Use Cases
            </h3>
            <ul className="space-y-1.5 text-xs text-zinc-300 list-disc list-inside">
              {topic.realWorldUseCases.map((u, i) => (
                <li key={i}>{u}</li>
              ))}
            </ul>
            {topic.backendUseCases && topic.backendUseCases.length > 0 && (
              <div className="rounded-lg border border-sky-500/30 bg-sky-500/10 p-3 space-y-1 text-xs">
                <div className="font-semibold text-sky-300 flex items-center gap-1.5">
                  <Server className="w-3.5 h-3.5" /> Django / FastAPI
                </div>
                {topic.backendUseCases.map((b, i) => (
                  <p key={i} className="text-sky-200/90 leading-relaxed">
                    {b}
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Common Mistakes & Best Practices */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" /> Common Mistakes
            </h3>
            <ul className="space-y-1.5 text-xs text-zinc-300 list-disc list-inside">
              {topic.commonMistakes.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>

            <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5 pt-2">
              <Check className="w-3.5 h-3.5" /> Best Practices
            </h3>
            <ul className="space-y-1.5 text-xs text-zinc-300 list-disc list-inside">
              {topic.bestPractices.map((b, i) => (
                <li key={i}>{b}</li>
              ))}
            </ul>
          </div>

          {/* Interview Q&A */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Interview Questions
            </h3>
            {topic.interviewQA.map((qa, i) => (
              <div key={i} className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3 space-y-1.5 text-xs">
                <p className="font-semibold text-zinc-100">{qa.question}</p>
                <p className="text-zinc-300 leading-relaxed">{qa.answer}</p>
              </div>
            ))}
          </div>

          {/* External Resources */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Recommended Resources
            </h3>
            <div className="space-y-1.5">
              {topic.resources.map((res, i) => (
                <a
                  key={i}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-950/60 text-xs text-indigo-300 hover:bg-zinc-800 transition-colors"
                >
                  <span>{res.label}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                </a>
              ))}
            </div>
          </div>

          {/* Personal Topic Notes */}
          <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <StickyNote className="w-3.5 h-3.5" /> Personal Notes
            </h3>
            <textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              rows={4}
              placeholder="Write your takeaways, gotchas, or snippets..."
              className="w-full px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-950 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
            <button
              type="button"
              onClick={handleSaveNote}
              className="w-full px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 cursor-pointer"
            >
              Save Topic Note
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
