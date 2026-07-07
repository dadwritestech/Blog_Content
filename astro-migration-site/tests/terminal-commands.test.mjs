import test from 'node:test';
import assert from 'node:assert/strict';
import { runCommand, JOKES } from '../src/scripts/terminal-commands.mjs';

const posts = [
  { slug: '2026-06-14-i-told-an-ai-to-build-me-a-pokemon-game', title: 'I told an AI to build me a Pokémon game' },
  { slug: '2026-05-30-a-35-billion-parameter-ai-runs-on-my-work-laptop', title: 'A 35 billion parameter AI runs on my work laptop' },
];

test('help lists all commands', () => {
  assert.match(runCommand('help', { posts }).output[0], /help.*ls.*open.*joke.*theme.*clear/);
});

test('whoami', () => {
  assert.equal(runCommand('whoami', {}).output[0], 'dad. ships docs & side quests.');
});

test('ls lists up to 5 post filenames', () => {
  assert.deepEqual(runCommand('ls', { posts }).output, posts.map((p) => `${p.slug}.md`));
});

test('open finds post by slug fragment and navigates', () => {
  const res = runCommand('open pokemon', { posts });
  assert.equal(res.navigate, '/blog/2026-06-14-i-told-an-ai-to-build-me-a-pokemon-game');
});

test('open finds post by title fragment case-insensitively', () => {
  const res = runCommand('open Billion', { posts });
  assert.equal(res.navigate, '/blog/2026-05-30-a-35-billion-parameter-ai-runs-on-my-work-laptop');
});

test('open with no match errors politely', () => {
  assert.match(runCommand('open zelda', { posts }).output[0], /no post matching 'zelda'/);
});

test('open without arg shows usage', () => {
  assert.match(runCommand('open', { posts }).output[0], /usage: open/);
});

test('nav shortcuts navigate', () => {
  assert.equal(runCommand('blog', {}).navigate, '/blog');
  assert.equal(runCommand('tools', {}).navigate, '/tools');
  assert.equal(runCommand('gaming', {}).navigate, '/gaming');
});

test('joke returns a known joke', () => {
  assert.ok(JOKES.includes(runCommand('joke', {}).output[0]));
});

test('theme and clear set flags', () => {
  assert.equal(runCommand('theme', {}).theme, true);
  assert.equal(runCommand('clear', {}).clear, true);
});

test('unknown command is not recognized', () => {
  assert.match(runCommand('frobnicate', {}).output[0], /'frobnicate' is not recognized/);
});
