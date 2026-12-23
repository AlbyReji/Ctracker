import { useState, useRef } from 'react';
import {
  Download,
  Upload,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Settings as SettingsIcon,
  Cloud,
  RefreshCw,
  Copy,
  Check,
  Loader2,
  Lock,
  Unlock,
  Eye,
  EyeOff,
} from 'lucide-react';
import { UserLearningSettings } from '../types';
import { BackupImportSummary } from '../utils/learningStorage';
import {
  GSheetSyncConfig,
  APPS_SCRIPT_TEMPLATE,
} from '../utils/googleSheetsSync';
import {
  sha256Hex,
  saveAppLockHash,
  loadAppLockHash,
  getEnvAccessKey,
  setSessionUnlocked,
} from '../utils/appLock';

interface SettingsViewProps {
  settings: UserLearningSettings;
  onUpdateSettings: (patch: Partial<UserLearningSettings>) => void;
  onExportJson: () => void;
  onImportJson: (file: File, mode: 'replace' | 'merge') => Promise<BackupImportSummary>;
  gsheetConfig: GSheetSyncConfig;
  onUpdateGsheetConfig: (patch: Partial<GSheetSyncConfig>) => void;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'error';
  syncMessage: string;
  onPushToSheet: () => Promise<{ ok: boolean; message: string }>;
  onPullFromSheet: (mode: 'merge' | 'replace') => Promise<BackupImportSummary>;
  onRequestReset: () => void;
}

export function SettingsView({
  settings,
  onUpdateSettings,
  onExportJson,
  onImportJson,
  gsheetConfig,
  onUpdateGsheetConfig,
  syncStatus,
  syncMessage,
  onPushToSheet,
  onPullFromSheet,
  onRequestReset,
}: SettingsViewProps) {
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [importResult, setImportResult] = useState<BackupImportSummary | null>(null);
  const [showScriptGuide, setShowScriptGuide] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [sheetResult, setSheetResult] = useState<string | null>(null);
  const [confirmSheetReplace, setConfirmSheetReplace] = useState(false);
  const [newAppKey, setNewAppKey] = useState('');
  const [showAppKey, setShowAppKey] = useState(false);
  const [showSyncToken, setShowSyncToken] = useState(false);
  const [hasLocalLock, setHasLocalLock] = useState(() => Boolean(loadAppLockHash()));
  const [lockMsg, setLockMsg] = useState<string | null>(null);
  const hasEnvLock = Boolean(getEnvAccessKey());
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_TEMPLATE);
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 1800);
    } catch {
      // Ignore clipboard error
    }
  };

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

      {/* App Lock (Secret Key Gate) */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-semibold text-zinc-100">
              App Lock (Secret Key Gate)
            </h3>
          </div>
          <span
            className={`text-xs font-mono ${
              hasLocalLock || hasEnvLock ? 'text-emerald-400' : 'text-zinc-500'
            }`}
          >
            {hasLocalLock || hasEnvLock ? 'Enabled' : 'Disabled'}
          </span>
        </div>

        <p className="text-xs text-zinc-400 leading-relaxed">
          Require a personal secret key before anyone can view your workspace in this browser.
          {hasEnvLock && ' (Build-time VITE_APP_ACCESS_KEY is also active.)'}
        </p>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <input
              type={showAppKey ? 'text' : 'password'}
              value={newAppKey}
              onChange={(e) => setNewAppKey(e.target.value)}
              placeholder="Enter new secret key..."
              className="w-full pl-3 pr-9 py-2 rounded-lg border border-zinc-800 bg-zinc-950 text-xs font-mono text-zinc-100"
            />
            <button
              type="button"
              onClick={() => setShowAppKey((s) => !s)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 cursor-pointer"
              aria-label={showAppKey ? 'Hide secret key' : 'Show secret key'}
            >
              {showAppKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          <button
            type="button"
            disabled={!newAppKey.trim()}
            onClick={async () => {
              const hash = await sha256Hex(newAppKey.trim());
              saveAppLockHash(hash);
              setSessionUnlocked(true);
              setHasLocalLock(true);
              setNewAppKey('');
              setLockMsg('Secret key saved! App will ask for this key on new browser sessions.');
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-40 cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" /> {hasLocalLock ? 'Update Key' : 'Enable Lock'}
          </button>
          {hasLocalLock && (
            <button
              type="button"
              onClick={() => {
                saveAppLockHash('');
                setHasLocalLock(false);
                setLockMsg('Browser lock disabled.');
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-zinc-700 bg-zinc-800 text-zinc-200 hover:bg-zinc-700 cursor-pointer"
            >
              <Unlock className="w-3.5 h-3.5" /> Disable Lock
            </button>
          )}
        </div>

        {lockMsg && (
          <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
            {lockMsg}
          </div>
        )}
      </div>

      {/* Google Sheets Auto-Save & Fetch */}
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cloud className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-semibold text-zinc-100">
              Google Sheets Auto-Sync (Save on Change & Fetch)
            </h3>
          </div>
          {syncStatus !== 'idle' && (
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-mono ${
                syncStatus === 'syncing'
                  ? 'text-indigo-300'
                  : syncStatus === 'synced'
                  ? 'text-emerald-400'
                  : 'text-rose-400'
              }`}
            >
              {syncStatus === 'syncing' && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {syncMessage}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="space-y-1.5">
            <label className="text-zinc-400 block">Google Apps Script Web App URL</label>
            <input
              type="url"
              value={gsheetConfig.webAppUrl}
              onChange={(e) => onUpdateGsheetConfig({ webAppUrl: e.target.value })}
              placeholder="https://script.google.com/macros/s/.../exec"
              className="w-full px-3 py-2 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-100 font-mono text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-zinc-400">Secret Sync Token (Private Passphrase)</label>
              <button
                type="button"
                onClick={() => {
                  const arr = new Uint8Array(16);
                  crypto.getRandomValues(arr);
                  const token = Array.from(arr, (b) => b.toString(16).padStart(2, '0')).join('');
                  onUpdateGsheetConfig({ syncToken: token });
                }}
                className="text-[11px] text-indigo-400 hover:underline cursor-pointer"
              >
                Generate Random
              </button>
            </div>
            <div className="relative">
              <input
                type={showSyncToken ? 'text' : 'password'}
                value={gsheetConfig.syncToken}
                onChange={(e) => onUpdateGsheetConfig({ syncToken: e.target.value })}
                placeholder="Enter or generate a secret token..."
                className="w-full pl-3 pr-9 py-2 rounded-lg border border-zinc-800 bg-zinc-950 text-zinc-100 font-mono text-xs"
              />
              <button
                type="button"
                onClick={() => setShowSyncToken((s) => !s)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                aria-label={showSyncToken ? 'Hide sync token' : 'Show sync token'}
              >
                {showSyncToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-xs">
          <label className="inline-flex items-center gap-2 text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={gsheetConfig.autoSave}
              onChange={(e) => onUpdateGsheetConfig({ autoSave: e.target.checked })}
              className="rounded border-zinc-700 bg-zinc-950"
            />
            Auto-save to Google Sheet whenever I make a change
          </label>
          <label className="inline-flex items-center gap-2 text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={gsheetConfig.autoFetchOnLoad}
              onChange={(e) => onUpdateGsheetConfig({ autoFetchOnLoad: e.target.checked })}
              className="rounded border-zinc-700 bg-zinc-950"
            />
            Auto-fetch & merge from Google Sheet when opening app
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={!gsheetConfig.webAppUrl.trim() || syncStatus === 'syncing'}
            onClick={async () => {
              const r = await onPushToSheet();
              setSheetResult(r.message);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-40 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" /> Save to Sheet Now
          </button>

          <button
            type="button"
            disabled={!gsheetConfig.webAppUrl.trim() || syncStatus === 'syncing'}
            onClick={async () => {
              const r = await onPullFromSheet('merge');
              setSheetResult(r.message);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold border border-zinc-700 bg-zinc-800 text-zinc-100 hover:bg-zinc-700 disabled:opacity-40 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Fetch & Merge
          </button>

          <button
            type="button"
            disabled={!gsheetConfig.webAppUrl.trim() || syncStatus === 'syncing'}
            onClick={() => setConfirmSheetReplace(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-rose-500/40 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 disabled:opacity-40 cursor-pointer"
          >
            Fetch & Replace
          </button>

          <button
            type="button"
            onClick={() => setShowScriptGuide((s) => !s)}
            className="ml-auto text-xs text-indigo-400 hover:underline cursor-pointer"
          >
            {showScriptGuide ? 'Hide Setup Guide' : '2-Minute Setup Guide & Script'}
          </button>
        </div>

        {gsheetConfig.lastSyncedAt && (
          <div className="text-[11px] font-mono text-zinc-500">
            Last synced: {new Date(gsheetConfig.lastSyncedAt).toLocaleString()}
          </div>
        )}

        {sheetResult && (
          <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 px-3 py-2 text-xs text-zinc-200">
            {sheetResult}
          </div>
        )}

        {confirmSheetReplace && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-3 space-y-2 text-xs">
            <div className="font-semibold text-rose-200">
              Replace local progress with Google Sheet data?
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmSheetReplace(false)}
                className="px-3 py-1 rounded bg-zinc-800 text-zinc-200 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  setConfirmSheetReplace(false);
                  const r = await onPullFromSheet('replace');
                  setSheetResult(r.message);
                }}
                className="px-3 py-1 rounded bg-rose-600 text-white font-semibold cursor-pointer"
              >
                Confirm Replace
              </button>
            </div>
          </div>
        )}

        {showScriptGuide && (
          <div className="rounded-lg border border-zinc-800 bg-zinc-950/80 p-4 space-y-3 text-xs">
            <ol className="list-decimal list-inside space-y-1 text-zinc-300">
              <li>Create a <strong>private</strong> Google Sheet (keep its sharing set to <strong>Restricted — Only you</strong>).</li>
              <li>Open <strong>Extensions → Apps Script</strong>, paste the script below, and replace <code>CHANGE_ME_TO_YOUR_SECRET_TOKEN</code> with your own Secret Sync Token above.</li>
              <li>Click <strong>Deploy → New deployment → Web app</strong> (<em>Execute as</em>: <strong>Me</strong>, <em>Who has access</em>: <strong>Anyone</strong> — required for browser CORS, while your Secret Token blocks all unauthorized requests).</li>
              <li>Paste the Web App URL above and click <strong>Save to Sheet Now</strong>.</li>
            </ol>
            <div className="flex items-center justify-between pt-1">
              <span className="font-semibold text-zinc-400">Apps Script Code</span>
              <button
                type="button"
                onClick={handleCopyScript}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-600 text-white text-[11px] font-medium cursor-pointer"
              >
                {copiedScript ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copiedScript ? 'Copied!' : 'Copy Script'}
              </button>
            </div>
            <pre className="p-3 rounded-lg bg-zinc-950 border border-zinc-800 font-mono text-[11px] text-emerald-300 overflow-x-auto max-h-56">
              <code>{APPS_SCRIPT_TEMPLATE}</code>
            </pre>
          </div>
        )}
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
