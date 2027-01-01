# Link Downloader

**Project page:** https://anasaran05.github.io/link-downloader/

Paste a link from YouTube, Pinterest or elsewhere and save the video or image to your Downloads folder.
It runs on your own computer (tested on macOS).

![The Link Downloader page](docs/screenshot.png)

## Features

- Videos from YouTube and other sites that [yt-dlp](https://github.com/yt-dlp/yt-dlp) supports, saved as MP4
- Images, such as Pinterest pins, and direct file links
- Transcripts as a text file, from the video's own captions (a video without captions has none)
- No size limit of its own: your free disk space is the limit
- An interactive background that moves away from your mouse or finger, and stays still if your system asks for reduced motion

## Setup

You need [Node.js](https://nodejs.org) and, on macOS, [Homebrew](https://brew.sh).

    brew install yt-dlp ffmpeg
    git clone https://github.com/anasaran05/link-downloader.git
    cd link-downloader
    npm install
    npm run build && npm start

Then open http://localhost:4848.

## Chrome extension

Saves the video or transcript of the tab you are on. Start the app, open `chrome://extensions`, turn on Developer mode, press **Load unpacked** and choose the `chrome-extension` folder.

## How it works

```mermaid
flowchart LR
  A[Paste a link] --> B{Direct file?}
  B -- yes --> D[Save it as it is]
  B -- no --> C[yt-dlp fetches the video]
  C -- no video --> E[Take the page's preview video or image]
  C --> F[Downloads folder]
  D --> F
  E --> F
```

## Good to know

- A playlist, or a page with several videos, saves only the first one.
- Private or login-only posts have not been tested. Very long videos have not been tested.
- If YouTube stops working: `brew upgrade yt-dlp`.
- It does not run on Cloudflare Workers or Vercel: it needs the `yt-dlp` program and a local disk.
- It answers only to your own computer. Do not expose it to the internet.
- Only download things you own or are allowed to save.

## Tests

    npm test

## License

MIT, see [LICENSE](LICENSE).
