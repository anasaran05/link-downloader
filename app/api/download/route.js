import path from 'node:path';
import { download } from '../../../lib/download.js';

export async function POST(request) {
  // Only this Mac's own page may call this: other websites cannot send JSON here, and the host check stops DNS rebinding.
  if (!/^(localhost|127\.0\.0\.1):\d+$/.test(request.headers.get('host') ?? '') ||
      !request.headers.get('content-type')?.startsWith('application/json'))
    return Response.json({ error: 'Not allowed.' }, { status: 403 });
  try {
    const { url } = await request.json();
    return Response.json({ file: path.basename(await download(url)) });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 400 });
  }
}
