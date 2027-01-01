import assert from 'node:assert/strict';
import { isFile, mediaFromHtml, parseUrl } from './lib/download.js';
import { pickLanguage, vttToText } from './lib/transcript.js';

assert.equal(parseUrl(' https://youtu.be/x '), 'https://youtu.be/x');
for (const bad of ['', 'file:///etc/passwd', '--exec=rm', 'javascript:alert(1)']) assert.throws(() => parseUrl(bad));
assert.equal(mediaFromHtml('<meta property="og:image" content="https://a/i.jpg?a=1&amp;b=2">'), 'https://a/i.jpg?a=1&b=2');
assert.equal(mediaFromHtml('<meta content="https://a/v.mp4" property="og:video"><meta property="og:image" content="x">'), 'https://a/v.mp4');
assert.equal(mediaFromHtml('<title>none</title>'), undefined);
assert.ok(isFile('image/jpeg') && isFile('application/pdf'));
assert.ok(!isFile('text/html') && !isFile('audio/mpegurl') && !isFile(null));
assert.equal(vttToText('WEBVTT\nKind: captions\n\n1\n00:00.000 --> 00:01.000\nhi <c>there</c>\n\n00:01.000 --> 00:02.000\nhi there\nyou &amp; me\n'), 'hi there\nyou & me');
assert.equal(pickLanguage({ subtitles: { live_chat: [] }, automatic_captions: { en: [], 'ta-orig': [] } }), 'ta-orig');
assert.equal(pickLanguage({ language: 'en', subtitles: { fr: [], 'en-GB': [] } }), 'en-GB');
assert.equal(pickLanguage({}), undefined);
assert.equal(pickLanguage({ language: 'ar', subtitles: {}, automatic_captions: { 'ar-orig': [], en: [] } }), 'ar-orig');
assert.equal(pickLanguage({ language: 'ar', subtitles: {}, automatic_captions: { 'ar-orig': [], en: [] } }, 'en'), 'en');
console.log('ok');
