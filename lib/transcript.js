import { mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { DIR, parseUrl, ytdlp } from './download.js';

// One language only: asking YouTube for many gets the request blocked.
export function pickLanguage({ language, subtitles = {}, automatic_captions: auto = {} }, want) {
  const manual = Object.keys(subtitles).filter((l) => l !== 'live_chat');
  const same = (l) => (base) => base && (l === base || l.startsWith(`${base}-`));
  // A language the user asked for wins, even when it is only an automatic translation.
  const asked = want && (manual.find((l) => same(l)(want)) ?? Object.keys(auto).find((l) => same(l)(want)));
  if (asked) return asked;
  return manual.find((l) => same(l)(language)) ?? manual.find((l) => same(l)('en'))
    ?? Object.keys(auto).find((l) => l.endsWith('-orig'))
    ?? manual[0] ?? Object.keys(auto).find((l) => same(l)(language) || same(l)('en'));
}

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: ' ', lrm: '', rlm: '' };

export function vttToText(vtt) {
  const lines = [];
  // Only the lines under a timestamp are speech; the header and cue numbers are not.
  for (const block of vtt.replace(/\r/g, '').split(/\n{2,}/)) {
    const rows = block.split('\n');
    const time = rows.findIndex((r) => r.includes('-->'));
    if (time < 0) continue;
    for (const row of rows.slice(time + 1)) {
      const line = row.replace(/<[^>]*>/g, '').replace(/&(\w+|#39);/g, (all, name) => entities[name] ?? all).trim();
      // Automatic captions roll, so each line appears twice in a row.
      if (line && line !== lines.at(-1)) lines.push(line);
    }
  }
  return lines.join('\n');
}

export async function transcript(text, want) {
  const url = parseUrl(text);
  const data = JSON.parse(await ytdlp(['-J', '--', url]));
  const info = data.entries?.[0] ?? data;
  const language = pickLanguage(info, want);
  if (!language) throw new Error('This video has no captions, so there is no transcript to save.');
  const temp = await mkdtemp(path.join(tmpdir(), 'transcript-'));
  try {
    const json = path.join(temp, 'info.json');
    await writeFile(json, JSON.stringify(info));
    await ytdlp(['--load-info-json', json, '--skip-download', '--write-subs', '--write-auto-subs',
      '--sub-langs', language.replace(/[^\w-]/g, '.'), '--convert-subs', 'vtt', '-P', temp, '-o', 'captions']);
    const found = (await readdir(temp)).find((f) => f.endsWith('.vtt'));
    const words = found && vttToText(await readFile(path.join(temp, found), 'utf8'));
    if (!words) throw new Error('The captions for this video could not be read.');
    const name = `${String(info.title || 'video').replace(/[/\\:\0]/g, '_').slice(0, 60)} [${info.id}] ${language}.txt`;
    const file = path.join(DIR, name);
    await writeFile(file, words + '\n');
    return file;
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}
