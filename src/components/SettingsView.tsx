import { useState, useRef } from 'react';
import {
  Download,
  Upload,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Settings as SettingsIcon,
} from 'lucide-react';
import { UserLearningSettings } from '../types';
import { BackupImportSummary } from '../utils/learningStorage';

interface SettingsViewProps {
  settings: UserLearningSettings;
  onUpdateSettings: (patch: Partial<UserLearningSettings>) => void;
  onExportJson: () => void;
  onImportJson: (file: File, mode: 'replace' | 'merge') => Promise<BackupImportSummary>;
  onRequestReset: () => void;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onExportJson,
  onImportJson,
  onRequestReset,
}: SettingsViewProps) {
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [importResult, setImportResult] = useState<BackupImportSummary | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleFilePicked = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    if (importMode === 'replace') {
      setPendingFile(file);
      return;
    }
    const res = await onImportJson(file, 'merge');
    setImportResult(res);
  };

  const confirmReplace = async () => {
    if (!pendingFile) return;
    const res = await onImportJson(pendingFile, 'replace');
    setImportResult(res);
    setPendingFile(null);
  };

  return (
    <div className="space-y-5 max-w-4xl">
      {/* Learning Preferences */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
        <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-2">
          <SettingsIcon className="w-4 h-4 text-indigo-400" /> Learning Targets & Deadline
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <label className="space-y-1.5">
            <span className="text-zinc-400 block">Daily Study Target (mins)</span>
            <input
              type="number"
              min={15}
              max={600}
              value={settings.dailyStudyTargetMins}
              onChange={(e) =>
                onUpdateSettings({
                  dailyStudyTargetMins: Math.max(15, Number(e.target.value) || 60),
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-100 font-mono"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-zinc-400 block">Daily Coding Target (problems)</span>
            <input
              type="number"
              min={1}
              max={30}
              value={settings.dailyCodingTarget}
              onChange={(e) =>
                onUpdateSettings({
                  dailyCodingTarget: Math.max(1, Number(e.target.value) || 3),
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-100 font-mono"
            />
          </label>
          <label className="space-y-1.5">
            <span className="text-zinc-400 block">Learning Deadline</span>
            <input
              type="date"
              value={settings.learningDeadline}
              onChange={(e) => onUpdateSettings({ learningDeadline: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-100 font-mono"
            />
          </label>
        </div>
      </div>

      {/* Browser Persistence Notice */}
      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 flex items-start gap-3 text-xs text-amber-200">
        <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-semibold text-amber-100">
            Local Browser Storage Notice
          </div>
          <p className="leading-relaxed text-amber-200/90">
            All your progress, notes, flashcards, code drafts, and study sessions are stored locally in this browser’s <code>localStorage</code> for this origin. Clearing browser site data or switching browsers/devices will not carry over your progress automatically. Export a JSON backup regularly!
          </p>
        </div>
      </div>

      {/* Backup & Restore */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
        <h3 className="text-sm font-semibold text-zinc-100">JSON Backup & Restore</h3>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onExportJson}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 cursor-pointer"
          >
            <Download className="w-4 h-4" /> Export Full JSON Backup
          </button>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-zinc-400">Import Mode:</span>
            <select
              value={importMode}
              onChange={(e) => setImportMode(e.target.value as 'merge' | 'replace')}
              className="px-2.5 py-1.5 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-200"
            >
              <option value="merge">Merge with Existing Progress</option>
              <option value="replace">Replace Existing Progress</option>
            </select>
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFilePicked}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold border border-zinc-700 bg-zinc-800 text-zinc-100 hover:bg-zinc-700 cursor-pointer"
          >
            <Upload className="w-4 h-4" /> Import JSON Backup
          </button>
        </div>

        {pendingFile && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3.5 space-y-2.5 text-xs">
            <div className="font-semibold text-rose-200 flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              Confirm Replace Existing Data?
            </div>
            <p className="text-rose-200/90">
              Importing <strong>{pendingFile.name}</strong> in Replace mode will overwrite your current local progress. Export a backup first if needed.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onExportJson}
                className="px-3 py-1 rounded bg-zinc-800 text-zinc-200 cursor-pointer"
              >
                Export Current First
              </button>
              <button
                type="button"
                onClick={() => setPendingFile(null)}
                className="px-3 py-1 rounded bg-zinc-800 text-zinc-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmReplace}
                className="px-3 py-1 rounded bg-rose-600 text-white font-semibold cursor-pointer"
              >
                Confirm Replace
              </button>
            </div>
          </div>
        )}

        {importResult && (
          <div
            className={`rounded-lg border p-3.5 text-xs space-y-1.5 ${
              importResult.ok
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
            }`}
          >
            <div className="font-semibold flex items-center gap-1.5">
              {importResult.ok ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400" />
              )}
              {importResult.message}
            </div>
            {importResult.details && (
              <div className="font-mono text-[11px] text-emerald-300/90">
                Schema v{importResult.details.schemaVersion} • Mode: {importResult.details.mode} • Topics: {importResult.details.topicsCount} • Problems: {importResult.details.problemsCount} • Notes: {importResult.details.notesCount} • Sessions: {importResult.details.sessionsCount}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Danger Zone */}
      <div className="rounded-xl border border-rose-500/30 bg-zinc-900/70 p-5 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-rose-400">Reset All Progress</h3>
          <p className="text-xs text-zinc-400">
            Clears all locally stored progress back to initial defaults.
          </p>
        </div>
        <button
          type="button"
          onClick={onRequestReset}
          className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-rose-600 text-white hover:bg-rose-500 cursor-pointer shrink-0"
        >
          Reset Everything
        </button>
      </div>
    </div>
  );
}
