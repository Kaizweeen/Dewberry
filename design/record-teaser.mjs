// Development only. Not part of the game build.
//
// Records design/teaser.html to design/teaser/dewberry-teaser.mp4 and .gif.
//   node design/record-teaser.mjs
//
// It serves the page with the mockups server's own config, opens it in headless
// Chrome, asks the page for every frame (seek, then the canvas as a PNG), and
// pipes the frames to ffmpeg. Needs Chrome and ffmpeg. Set CHROME to a different
// browser path if Chrome is somewhere else.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { wav } from './teaser-sound.mjs';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = join(here, 'teaser');
const mp4 = join(out, 'dewberry-teaser.mp4');
const gif = join(out, 'dewberry-teaser.gif');
const CHROME =
  process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const DEBUG_PORT = 9333;
mkdirSync(out, { recursive: true });

/** Runs ffmpeg and resolves when it exits cleanly. */
function ffmpeg(args, stdin = 'ignore') {
  const child = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...args], {
    stdio: [stdin, 'inherit', 'inherit'],
  });
  const done = once(child, 'close').then(([code]) => {
    if (code !== 0) throw new Error(`ffmpeg exited with ${code}`);
  });
  return { child, done };
}

// Its own port, so it does not fight a mockups server that is already open.
const server = await createServer({
  configFile: join(here, 'vite.config.mjs'),
  server: { port: 3411, strictPort: false },
  logLevel: 'error',
});
await server.listen();
const page = `${server.resolvedUrls.local[0]}design/teaser.html?record`;

const profile = mkdtempSync(join(tmpdir(), 'dewberry-teaser-'));
const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${DEBUG_PORT}`,
  `--user-data-dir=${profile}`,
  '--no-first-run',
  page,
]);

try {
  // Find the page's debugging socket.
  let url;
  for (let tries = 0; url === undefined; tries++) {
    try {
      const tabs = await (
        await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`)
      ).json();
      url = tabs.find((t) => t.type === 'page')?.webSocketDebuggerUrl;
    } catch {
      // Chrome is still starting.
    }
    if (url === undefined) {
      if (tries > 100) throw new Error('Chrome did not start.');
      await new Promise((r) => setTimeout(r, 100));
    }
  }
  const sock = new WebSocket(url);
  await once(sock, 'open');
  let lastId = 0;
  const waiting = new Map();
  sock.addEventListener('message', (m) => {
    const reply = JSON.parse(m.data);
    waiting.get(reply.id)?.(reply);
    waiting.delete(reply.id);
  });
  /** Evaluates an expression in the page and returns its value. */
  const run = (expression) =>
    new Promise((ok, no) => {
      waiting.set(++lastId, (reply) => {
        const failed = reply.error ?? reply.result.exceptionDetails;
        if (failed) no(new Error(JSON.stringify(failed)));
        else ok(reply.result.result.value);
      });
      sock.send(
        JSON.stringify({
          id: lastId,
          method: 'Runtime.evaluate',
          params: { expression, awaitPromise: true, returnByValue: true },
        })
      );
    });

  // The page may still be loading: wait until it says its art and type are in.
  for (let tries = 0; ; tries++) {
    const ready = await run(
      'window.teaserReady ? window.teaserReady.then(() => true) : false'
    ).catch(() => false);
    if (ready) break;
    if (tries > 100) throw new Error('The teaser page did not load.');
    await new Promise((r) => setTimeout(r, 100));
  }
  const { fps, duration, sounds } = await run('window.teaser');
  const frames = fps * duration;
  // The soundtrack, made from the page's own list of sounds. It sits in the
  // temp folder beside Chrome's profile and goes when that does.
  const sound = join(profile, 'teaser.wav');
  writeFileSync(sound, wav(sounds, duration));

  const film = ffmpeg(
    [
      '-f',
      'image2pipe',
      '-framerate',
      String(fps),
      '-c:v',
      'png',
      '-i',
      '-',
      '-i',
      sound,
      '-c:a',
      'aac',
      '-b:a',
      '192k',
      '-af',
      'pan=stereo|c0=c0|c1=c0',
      '-c:v',
      'libx264',
      '-preset',
      'slow',
      '-crf',
      '14',
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart',
      mp4,
    ],
    'pipe'
  );
  for (let i = 0; i < frames; i++) {
    const png = await run(
      `seek(${i / fps}); document.getElementById('film').toDataURL('image/png').slice(22)`
    );
    if (!film.child.stdin.write(Buffer.from(png, 'base64')))
      await once(film.child.stdin, 'drain');
    if (i % fps === 0) process.stdout.write(`\r${i / fps} of ${duration} s`);
  }
  film.child.stdin.end();
  await film.done;
  console.log(`\rwrote ${mp4}`);

  // Half size. Area scaling keeps the pixel art square and softens only the drawings.
  await ffmpeg([
    '-i',
    mp4,
    '-vf',
    'fps=15,scale=960:540:flags=area,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=none',
    gif,
  ]).done;
  console.log(`wrote ${gif}`);
  sock.close();
} finally {
  chrome.kill();
  await server.close();
  // Chrome may still hold its profile for a moment on Windows. It is in the temp folder either way.
  try {
    rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
  } catch {
    // Left for the system's own cleanup.
  }
}
