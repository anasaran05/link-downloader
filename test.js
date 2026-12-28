import assert from 'node:assert/strict';
import { isFile, mediaFromHtml, parseUrl } from './lib/download.js';

assert.equal(parseUrl(' https://youtu.be/x '), 'https://youtu.be/x');
for (const bad of ['', 'file:///etc/passwd', '--exec=rm', 'javascript:alert(1)']) assert.throws(() => parseUrl(bad));
assert.equal(mediaFromHtml('<meta property="og:image" content="https://a/i.jpg?a=1&amp;b=2">'), 'https://a/i.jpg?a=1&b=2');
assert.equal(mediaFromHtml('<meta content="https://a/v.mp4" property="og:video"><meta property="og:image" content="x">'), 'https://a/v.mp4');
assert.equal(mediaFromHtml('<title>none</title>'), undefined);
assert.ok(isFile('image/jpeg') && isFile('application/pdf'));
assert.ok(!isFile('text/html') && !isFile('audio/mpegurl') && !isFile(null));
console.log('ok');
