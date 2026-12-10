'use strict';

// The Claude Code plugin: the repository is its own marketplace, and the plugin lives in
// claude-plugin/. Its skills are the same files `d2s init` copies, so they must work without
// being rendered. The Claude plugin directory refuses code from organizations it hasn't
// verified, so the folder holds Markdown, JSON and images only.

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const json = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const pkg = json('package.json');
const PLUGIN = path.join(ROOT, 'claude-plugin');
const plugin = json('claude-plugin/.claude-plugin/plugin.json');
const market = json('.claude-plugin/marketplace.json');
const SKILLS = path.join(PLUGIN, 'skills');
const skills = fs.readdirSync(SKILLS).filter((n) => n.startsWith('d2s-')).sort();

test('claude plugin: its version follows package.json', () => {
  assert.equal(plugin.name, pkg.name);
  assert.equal(plugin.version, pkg.version, 'bump claude-plugin/.claude-plugin/plugin.json with package.json');
  assert.equal(plugin.license, pkg.license);
});

test('claude plugin: the marketplace lists the plugin folder', () => {
  assert.equal(market.plugins.length, 1);
  assert.equal(market.plugins[0].name, plugin.name);
  assert.equal(path.join(ROOT, market.plugins[0].source), PLUGIN);
});

test('claude plugin: the folder holds only what the plugin directory accepts', () => {
  const files = fs.readdirSync(PLUGIN, { recursive: true, withFileTypes: true }).filter((e) => e.isFile());
  const names = files.map((e) => path.relative(PLUGIN, path.join(e.parentPath || e.path, e.name)).split(path.sep).join('/')).sort();
  for (const name of names) assert.match(name, /\.(md|json|png)$/, `${name}: Markdown, JSON and images only, no code`);
  assert.ok(names.includes('README.md'), 'the directory requires a README');
  assert.ok(names.includes('.claude-plugin/icon.png'));
  assert.ok(!names.includes('package.json'), 'no package.json: the directory refuses its bin field');
  // The last four are read by the plugin directory for the listing, not by Claude Code.
  const known = ['name', 'displayName', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'keywords', 'icon', 'documentationUrl', 'supportUrl', 'privacyPolicyUrl'];
  assert.deepEqual(Object.keys(plugin).filter((k) => !known.includes(k)), []);
});

test('claude plugin: the listing fields point at files and pages that exist', () => {
  assert.ok(fs.existsSync(path.join(PLUGIN, plugin.icon)), 'icon is a path inside the plugin');
  for (const key of ['documentationUrl', 'supportUrl', 'privacyPolicyUrl']) assert.match(plugin[key], /^https:\/\/github\.com\/eranlipi\/discovery-to-spec/, key);
  assert.ok(plugin.privacyPolicyUrl.endsWith('/claude-plugin/PRIVACY.md'));
});

test('claude plugin: ships every packaged skill', () => {
  assert.ok(pkg.files.includes('claude-plugin/skills'), 'the npm package ships the same skills for init');
  assert.deepEqual(skills, ['d2s-decide', 'd2s-explore', 'd2s-frame', 'd2s-handoff', 'd2s-options', 'd2s-research', 'd2s-spec']);
});

test('claude plugin: skills read cli and dir from .d2s.json instead of placeholders', () => {
  for (const name of skills) {
    const text = fs.readFileSync(path.join(SKILLS, name, 'SKILL.md'), 'utf8');
    assert.match(text, new RegExp(`^---\\nname: ${name}\\ndescription: `), `${name} has front matter`);
    assert.doesNotMatch(text, /\{\{\w+\}\}/, `${name} has no placeholders: a plugin installs it as is`);
    assert.match(text, /^Setup: `\.d2s\.json` at the repository root holds `cli`/m, `${name} explains <cli> and <dir>`);
    assert.match(text, /give the user the two commands that set it up, `npm i -D discovery-to-spec` and then `npx d2s init`/, `${name} handles a repository without d2s`);
    assert.match(text, /never download or install anything on your own/, `${name} leaves installing to the user`);
    assert.doesNotMatch(text, /npx discovery-to-spec/, `${name} never has npx download the package`);
    assert.match(text, /Run `<cli>` only when it is a d2s command/, `${name} doesn't run an arbitrary command from .d2s.json`);
  }
});

test('claude plugin: /d2s-handoff checks the exploration before anything is built', () => {
  const text = fs.readFileSync(path.join(SKILLS, 'd2s-handoff', 'SKILL.md'), 'utf8');
  const steps = text.slice(text.indexOf('\n1. '));
  assert.match(steps, /^\n1\. Before reading or building anything, run `<cli> check <id> --strict --json`/, 'the check is the first step');
  assert.match(steps, /code `stale`[^\n]*Run `<cli> handoff <id>`/, 'an out-of-date handoff is regenerated');
  assert.match(steps, /code `changed`[^\n]*Stop[^\n]*don't run `<cli> reopen <id>` unless the user asks/, 'a direction edited after approval goes back to people');
  assert.match(steps, /Never build from an older `handoff\.md`/);
});
