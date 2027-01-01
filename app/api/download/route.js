import path from 'node:path';
import { download } from '../../../lib/download.js';
import { transcript } from '../../../lib/transcript.js';

export async function POST(request) {
  // Only this Mac's own page may call this: other websites cannot send JSON here, and the host check stops DNS rebinding.
  if (!/^(localhost|127\.0\.0\.1):\d+$/.test(request.headers.get('host') ?? '') ||
      !request.headers.get('content-type')?.startsWith('application/json'))
    return Response.json({ error: 'Not allowed.' }, { status: 403 });
  try {
    const { url, kind, lang } = await request.json();
    // A language code such as "en" or "ar-orig"; anything else is ignored.
    const want = /^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})?$/.test(lang ?? '') ? lang : undefined;
    const save = kind === 'transcript' ? (u) => transcript(u, want) : download;
    return Response.json({ file: path.basename(await save(url)) });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 400 });
  }
}
