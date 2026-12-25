// Shared by drive.mjs and screenshots.mjs: finds Chrome or Edge and collects what a developer should know about.
import { existsSync } from 'node:fs';
import puppeteer from 'puppeteer-core';

const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);

/** The value after `--name` on the command line. */
export function option(name) {
  const at = process.argv.indexOf(`--${name}`);
  return at > 0 ? process.argv[at + 1] : undefined;
}

export const baseUrl = () => (option('base') ?? 'http://localhost:3020').replace(/\/+$/, '');

/** `language` is what the browser asks for. The site has to ignore it. */
export async function launch({ language = 'en-US' } = {}) {
  const executablePath = CANDIDATES.find((path) => existsSync(path));
  if (!executablePath) throw new Error('Chrome or Edge not found. Set CHROME_PATH.');
  // The software renderer draws the map on machines without a graphics card.
  const args = [`--lang=${language}`, '--enable-unsafe-swiftshader'];
  return puppeteer.launch({ executablePath, headless: true, args, protocolTimeout: 45_000 });
}

// What a computer without a graphics card (GitHub's) says about its own speed while it draws the map.
const slowGraphics = /GL Driver Message \(OpenGL, Performance/;

/** Errors, warnings and failed requests of a page. A visitor would not notice; we want to. */
export function watch(page) {
  const problems = [];
  page.on('console', (message) => {
    if (!['error', 'warn'].includes(message.type())) return;
    if (slowGraphics.test(message.text())) return;
    problems.push(`${message.text().slice(0, 300)} (${message.location().url ?? 'no address'})`);
  });
  page.on('pageerror', (error) => problems.push(String(error).slice(0, 300)));
  page.on('response', (answer) => {
    if (answer.status() >= 400) problems.push(`${answer.status()} ${answer.url()}`);
  });
  return problems;
}
