import { spawn } from 'node:child_process';
import { createWriteStream } from 'node:fs';
import { unlink } from 'node:fs/promises';
import { homedir } from 'node:os';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

export const DIR = process.env.DOWNLOAD_DIR || path.join(homedir(), 'Downloads');

export function parseUrl(text) {
  const url = URL.parse(String(text ?? '').trim());
  if (!url || !['http:', 'https:'].includes(url.protocol)) throw new Error('Paste a full link that starts with http or https.');
  return url.href;
}

export const ytdlp = (args) => new Promise((resolve, reject) => {
  const p = spawn('yt-dlp', ['--ignore-config', '--no-playlist', '--playlist-items', '1', ...args]);
  let out = '', err = '';
  p.stdout.on('data', (d) => (out += d));
  p.stderr.on('data', (d) => (err += d));
  p.on('error', () => reject(new Error('yt-dlp is not installed. Run: brew install yt-dlp')));
  p.on('close', (code) => {
    if (code === 0) return resolve(out);
    reject(new Error(err.split('\n').find((l) => l.startsWith('ERROR:'))?.slice(7) || 'Nothing to download at that link.'));
  });
});

async function video(url) {
  const out = await ytdlp(['-t', 'mp4', '-P', DIR, '-o', '%(title).150B [%(id)s].%(ext)s', '--no-simulate', '--print', 'after_move:filepath', '--', url]);
  const file = out.trim().split('\n').pop();
  if (!file) throw new Error('Nothing to download at that link.');
  return file;
}

// Stream playlists (mpegurl, dash) are videos for yt-dlp, not files.
export const isFile = (type) => /^(image|audio|video|application\/(pdf|zip|octet-stream))\b/.test(type ?? '') && !/mpegurl|dash/i.test(type);

export function mediaFromHtml(html) {
  for (const key of ['og:video:secure_url', 'og:video', 'og:image']) {
    for (const [tag] of html.matchAll(/<meta\b[^>]*>/gi)) {
      if (!new RegExp(`(property|name)=["']${key}["']`, 'i').test(tag)) continue;
      const value = tag.match(/content=["']([^"']+)["']/i)?.[1];
      if (value) return value.replaceAll('&amp;', '&');
    }
  }
}

// Images and plain files, which yt-dlp does not handle.
async function direct(url, followPage = true) {
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`The site answered ${res.status}.`);
  const type = res.headers.get('content-type') || '';
  if (type.includes('text/html')) {
    const media = followPage && mediaFromHtml(await res.text());
    if (!media) throw new Error('No video, image or file found on that page.');
    return direct(parseUrl(new URL(media, res.url).href), false);
  }
  let name = path.basename(new URL(res.url).pathname).replace(/[^\w.-]/g, '_').replace(/^\.+/, '') || 'download';
  if (!path.extname(name)) name += '.' + (type.split('/')[1]?.split(/[;+]/)[0] || 'bin');
  const file = path.join(DIR, `${Date.now()}-${name.slice(-120)}`);
  try {
    await pipeline(Readable.fromWeb(res.body), createWriteStream(file, { flags: 'wx' }));
  } catch (e) {
    await unlink(file).catch(() => {});
    throw e;
  }
  return file;
}

export async function download(text) {
  const url = parseUrl(text);
  // A link straight to a file is saved as it is; yt-dlp would repackage an image as a video.
  const head = await fetch(url, { method: 'HEAD' }).catch(() => null);
  if (head?.ok && isFile(head.headers.get('content-type'))) return direct(url);
  try {
    return await video(url);
  } catch (e) {
    // Only these mean "not a video"; anything else is a real failure to report.
    if (!/No video formats|Unsupported URL/i.test(e.message)) throw e;
    return direct(url);
  }
}
