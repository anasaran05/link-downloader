# Link Downloader

Paste a link from YouTube, Pinterest or elsewhere and save the video or image to your Downloads folder.
It runs on your own computer (tested on macOS).

## Setup

    brew install yt-dlp ffmpeg
    npm install
    npm run build && npm start     # then open http://localhost:4848

If YouTube stops working: `brew upgrade yt-dlp`.

It does not run on Cloudflare Workers or Vercel: it needs the `yt-dlp` program and a local disk.
Only download things you own or are allowed to save.

## License

MIT, see [LICENSE](LICENSE).
