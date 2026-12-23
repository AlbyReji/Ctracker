import { TrackerState } from '../types';
import { validateBackupPayload } from './learningStorage';

export const GSHEET_CONFIG_KEY = 'ctracker_gsheet_sync_v1';

export interface GSheetSyncConfig {
  webAppUrl: string;
  syncToken: string;
  autoSave: boolean;
  autoFetchOnLoad: boolean;
  lastSyncedAt?: string;
}

export function loadGSheetConfig(): GSheetSyncConfig {
  try {
    const raw = localStorage.getItem(GSHEET_CONFIG_KEY);
    if (!raw) {
      return { webAppUrl: '', syncToken: '', autoSave: true, autoFetchOnLoad: false };
    }
    const parsed = JSON.parse(raw) as Partial<GSheetSyncConfig>;
    return {
      webAppUrl: typeof parsed.webAppUrl === 'string' ? parsed.webAppUrl : '',
      syncToken: typeof parsed.syncToken === 'string' ? parsed.syncToken : '',
      autoSave: parsed.autoSave ?? true,
      autoFetchOnLoad: parsed.autoFetchOnLoad ?? false,
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : undefined,
    };
  } catch {
    return { webAppUrl: '', syncToken: '', autoSave: true, autoFetchOnLoad: false };
  }
}

export function saveGSheetConfig(cfg: GSheetSyncConfig): void {
  try {
    localStorage.setItem(GSHEET_CONFIG_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore storage errors
  }
}

export const APPS_SCRIPT_TEMPLATE = `// Paste this into Extensions -> Apps Script in your Google Sheet
const SECRET_TOKEN = 'CHANGE_ME_TO_YOUR_SECRET_TOKEN'; // Must match Ctracker Settings
const BACKUP_SHEET = 'CtrackerBackup';
const SUMMARY_SHEET = 'Summary';
const CHUNK_SIZE = 45000; // Google Sheets max is 50,000 chars per cell

function isAuthorized(e) {
  if (!SECRET_TOKEN || SECRET_TOKEN === 'CHANGE_ME_TO_YOUR_SECRET_TOKEN') return false;
  return e && e.parameter && e.parameter.token === SECRET_TOKEN;
}

function doPost(e) {
  try {
    if (!isAuthorized(e)) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: false, error: 'Unauthorized: invalid sync token' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    const raw = e.postData.contents;
    const data = JSON.parse(raw);
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    // 1. Store full JSON in 45k-char chunks in CtrackerBackup
    let sheet = ss.getSheetByName(BACKUP_SHEET) || ss.insertSheet(BACKUP_SHEET);
    sheet.clearContents();
    const chunks = [];
    for (let i = 0; i < raw.length; i += CHUNK_SIZE) {
      chunks.push([raw.slice(i, i + CHUNK_SIZE)]);
    }
    if (chunks.length > 0) {
      sheet.getRange(1, 1, chunks.length, 1).setValues(chunks);
    }
    sheet.getRange(1, 2).setValue(new Date().toISOString());

    // 2. Write human-readable Summary tab
    let sumSheet = ss.getSheetByName(SUMMARY_SHEET) || ss.insertSheet(SUMMARY_SHEET);
    sumSheet.clearContents();
    const daysDone = (data.days || []).filter(d => d.status === 'Completed').length;
    const lcDone = (data.problems || []).filter(p => p.status && p.status.startsWith('Solved')).length;
    const topicMap = (data.learning && data.learning.topicProgress) || {};
    const topicsDone = Object.values(topicMap).filter(t => t.status === 'Completed').length;
    const probMap = (data.learning && data.learning.problemProgress) || {};
    const codingDone = Object.values(probMap).filter(p => p.status === 'Completed').length;

    sumSheet.getRange(1, 1, 5, 2).setValues([
      ['Metric', 'Value'],
      ['Last Synced', new Date().toLocaleString()],
      ['56-Day Prep Completed', daysDone + ' / 56'],
      ['Python Curriculum Topics Completed', topicsDone],
      ['Coding Practice Solved', codingDone + ' (LC: ' + lcDone + ')'],
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, chunks: chunks.length }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  try {
    if (!isAuthorized(e)) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: false, error: 'Unauthorized: invalid sync token' }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(BACKUP_SHEET);
    if (!sheet || sheet.getLastRow() === 0) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: false, empty: true }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    const values = sheet.getRange(1, 1, sheet.getLastRow(), 1).getValues();
    const raw = values.map(r => r[0]).join('');
    return ContentService
      .createTextOutput(raw)
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

function buildAuthorizedUrl(webAppUrl: string, syncToken: string): string {
  const base = webAppUrl.trim();
  const sep = base.includes('?') ? '&' : '?';
  return `${base}${sep}token=${encodeURIComponent(syncToken.trim())}`;
}

export async function pushToGoogleSheet(
  webAppUrl: string,
  state: TrackerState,
  syncToken = ''
): Promise<{ ok: boolean; message: string }> {
  const url = webAppUrl.trim();
  if (!url.startsWith('https://script.google.com/')) {
    return {
      ok: false,
      message: 'Invalid URL: must start with https://script.google.com/',
    };
  }
  if (url.endsWith('/dev')) {
    return {
      ok: false,
      message: 'Use the /exec deployment URL (Deploy -> New deployment), not the /dev test URL.',
    };
  }
  if (!syncToken.trim()) {
    return {
      ok: false,
      message: 'Please set a Secret Sync Token in Settings before syncing.',
    };
  }
  try {
    const payload = JSON.stringify({
      ...state,
      exportedAt: new Date().toISOString(),
    });
    // Use text/plain to avoid CORS preflight with Google Apps Script Web Apps
    const res = await fetch(buildAuthorizedUrl(url, syncToken), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: payload,
    });
    if (!res.ok) {
      return { ok: false, message: `Google Sheet returned HTTP ${res.status}` };
    }
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (data.ok === false) {
      return { ok: false, message: data.error || 'Apps Script error' };
    }
    return { ok: true, message: 'Synced to Google Sheet.' };
  } catch (err) {
    console.error('[Ctracker Google Sheet Sync POST Error]', err);
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('Failed to fetch')) {
      return {
        ok: false,
        message:
          'Failed to fetch: Ensure Apps Script is deployed as Web app with "Who has access: Anyone" (not "Only myself"), authorized, and using the /exec URL.',
      };
    }
    return {
      ok: false,
      message: msg ? `Sync failed: ${msg}` : 'Network error syncing to Google Sheet.',
    };
  }
}

export async function fetchFromGoogleSheet(
  webAppUrl: string,
  syncToken = ''
): Promise<{ ok: boolean; message: string; payload?: Partial<TrackerState> }> {
  const url = webAppUrl.trim();
  if (!url.startsWith('https://script.google.com/')) {
    return {
      ok: false,
      message: 'Invalid URL: must start with https://script.google.com/',
    };
  }
  if (url.endsWith('/dev')) {
    return {
      ok: false,
      message: 'Use the /exec deployment URL (Deploy -> New deployment), not the /dev test URL.',
    };
  }
  if (!syncToken.trim()) {
    return {
      ok: false,
      message: 'Please set a Secret Sync Token in Settings before fetching.',
    };
  }
  try {
    const res = await fetch(buildAuthorizedUrl(url, syncToken), { method: 'GET' });
    if (!res.ok) {
      return { ok: false, message: `Google Sheet returned HTTP ${res.status}` };
    }
    const parsed = (await res.json()) as unknown;
    if (
      parsed &&
      typeof parsed === 'object' &&
      'ok' in parsed &&
      (parsed as { ok?: boolean }).ok === false &&
      'error' in parsed
    ) {
      return {
        ok: false,
        message: String((parsed as { error?: string }).error || 'Google Sheet error'),
      };
    }
    if (
      parsed &&
      typeof parsed === 'object' &&
      'empty' in parsed &&
      (parsed as { empty?: boolean }).empty
    ) {
      return {
        ok: false,
        message: 'Google Sheet backup is currently empty. Push your data first.',
      };
    }
    if (!validateBackupPayload(parsed)) {
      return {
        ok: false,
        message: 'Data in Google Sheet is not a valid Ctracker backup.',
      };
    }
    return { ok: true, message: 'Fetched backup from Google Sheet.', payload: parsed };
  } catch (err) {
    console.error('[Ctracker Google Sheet Fetch Error]', err);
    const msg = err instanceof Error ? err.message : '';
    if (msg.includes('Failed to fetch')) {
      return {
        ok: false,
        message:
          'Failed to fetch: Ensure Apps Script is deployed as Web app with "Who has access: Anyone" (not "Only myself") and using the /exec URL.',
      };
    }
    return {
      ok: false,
      message: msg ? `Fetch failed: ${msg}` : 'Network error fetching from Google Sheet.',
    };
  }
}
