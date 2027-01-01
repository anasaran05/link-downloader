'use client';
import { useState } from 'react';
import { Theme } from '@astryxdesign/core/theme';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Center } from '@astryxdesign/core/Center';
import { Heading } from '@astryxdesign/core/Heading';
import { Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Grid } from '@astryxdesign/core/Grid';
import { VStack } from '@astryxdesign/core/VStack';
import { theme } from './theme';
import Background from './Background';

const steps = [
  ['1. Copy', 'Copy a link from YouTube, Pinterest or any page.'],
  ['2. Paste', 'Put it in the box and press Download or Get transcript.'],
  ['3. Done', 'The file lands in your Downloads folder.'],
];

export default function Page() {
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(null);
  const [result, setResult] = useState(null);

  async function run(kind = 'media') {
    if (busy || !url.trim()) return;
    setBusy(kind);
    setResult(null);
    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ url, kind }),
      });
      setResult(await res.json());
    } catch {
      setResult({ error: 'The app stopped responding. Check that it is still running.' });
    }
    setBusy(null);
  }

  return (
    <Theme theme={theme} mode="light">
      <Background />
      <Center axis="horizontal" padding={4}>
        <VStack gap={6} width="100%" maxWidth={640} paddingBlock={8}>
          <VStack gap={2} hAlign="center" className="rise">
            <Heading level={1} type="display-2" color="accent" justify="center">Link Downloader</Heading>
            <Text type="large" justify="center">Paste a link. Keep the video, image or transcript.</Text>
          </VStack>

          <Card padding={5} elevation="med" className="rise rise-2">
            <VStack gap={3}>
              <TextInput size="lg" type="url" label="Link" placeholder="https://youtube.com/watch?v=..." value={url} onChange={setUrl} onEnter={() => run()} hasClear />
              <Button size="lg" label={busy === 'media' ? 'Downloading' : 'Download'} variant="primary" isLoading={busy === 'media'} isDisabled={busy === 'transcript'} onClick={() => run()} />
              <Button size="lg" label={busy === 'transcript' ? 'Getting transcript' : 'Get transcript'} variant="secondary" isLoading={busy === 'transcript'} isDisabled={busy === 'media'} onClick={() => run('transcript')} />
            </VStack>
          </Card>

          {result?.file && <Banner status="success" title="Saved to Downloads" description={result.file} />}
          {result?.error && <Banner status="error" title="Could not download" description={result.error} />}

          <VStack gap={3} className="rise rise-3">
            <Center axis="horizontal">
              <Text type="large" color="accent" className="nudge" aria-hidden>↓</Text>
            </Center>
            <Grid columns={{ minWidth: 180 }} gap={3}>
              {steps.map(([title, text]) => (
                <Card key={title} padding={4}>
                  <VStack gap={1}>
                    <Heading level={3} accessibilityLevel={2} color="accent">{title}</Heading>
                    <Text>{text}</Text>
                  </VStack>
                </Card>
              ))}
            </Grid>
          </VStack>

          <Text type="supporting" justify="center">Only download things you own or are allowed to save.</Text>
        </VStack>
      </Center>
    </Theme>
  );
}
