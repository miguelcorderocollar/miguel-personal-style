// Static checks that keep the kit's public surface honest. No browser needed.
//   node scripts/check-kit.mjs
// - tokens.json and the CSS variables agree (colours for both themes, type sizes, spacing)
// - every entry point in package.json exists, and the published file list covers it
// - the .d.ts files declare exactly what the JavaScript exports
// - custom-elements.json lists exactly the attributes <mcc-dots> and <mcc-player> observe
// - the package version has a CHANGELOG entry
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const assets = path.join(root, 'skills/mikelon-design-system/assets');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const pkg = JSON.parse(read('package.json'));
const failures = [];
const check = (name, fn) => { try { fn(); } catch (error) { failures.push(`${name}: ${error.message}`); } };

// Tokens ↔ CSS.
const tokens = JSON.parse(fs.readFileSync(path.join(assets, 'tokens.json'), 'utf8'));
const css = fs.readFileSync(path.join(assets, 'personal-style.css'), 'utf8');
const hex = value => { let v = value.trim().toLowerCase().replace('#', ''); if (v.length === 3) v = [...v].map(c => c + c).join(''); return '#' + v; };
const block = selector => { const start = css.indexOf(selector + '{'); assert(start >= 0, `${selector} not found in personal-style.css`); return css.slice(start, css.indexOf('}', start)); };
const variables = text => Object.fromEntries([...text.matchAll(/--mcc-([a-z0-9-]+):([^;]+);?/g)].map(([, name, value]) => [name, value.trim()]));
const roles = {paper: 'paper', ink: 'ink', muted: 'muted', surface: 'surface', accent: 'accent', rule: 'rule', ruleStrong: 'rule-strong'};
for (const [theme, selector] of [['dark', '.mcc-style'], ['dark', '.mcc-style.mcc-dark'], ['light', '.mcc-style.mcc-light']]) check(`colours ${selector}`, () => {
  const vars = variables(block(selector));
  for (const [token, name] of Object.entries(roles)) assert.equal(hex(vars[name]), hex(tokens[theme][token]), `--mcc-${name} is ${vars[name]}, tokens.json ${theme}.${token} is ${tokens[theme][token]}`);
});
check('type sizes', () => {
  const vars = variables(block('.mcc-style'));
  for (const [name, spec] of Object.entries(tokens.type)) {
    if (typeof spec !== 'object') continue;
    const expected = typeof spec.size === 'number' ? `${spec.size}px` : spec.size.replace(/\s+/g, '');
    assert.equal(vars[`size-${name}`]?.replace(/\s+/g, ''), expected, `--mcc-size-${name}`);
  }
});
check('spacing', () => {
  const vars = variables(block('.mcc-style'));
  tokens.space.forEach((value, index) => assert.equal(vars[`space-${index + 1}`], `${value}px`, `--mcc-space-${index + 1}`));
});

// Entry points.
const targets = Object.values(pkg.exports).flatMap(value => typeof value === 'string' ? [value] : Object.values(value));
check('exports exist', () => { for (const target of targets) if (!target.includes('*')) assert(fs.existsSync(path.join(root, target)), `${target} is missing`); });
check('exports are published', () => {
  const covered = target => pkg.files.some(entry => {
    const pattern = entry.replace(/\/$/, '/**');
    const regex = new RegExp('^' + pattern.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*\*/g, '.+').replace(/(?<!\.)\*/g, '[^/]+') + '$');
    return regex.test(target.replace(/^\.\//, '')) || target.replace(/^\.\//, '').startsWith(entry);
  });
  for (const target of targets) if (target !== './package.json') assert(covered(target), `${target} is not in "files"`);
});
check('index.css imports', () => {
  for (const [, file] of read('skills/mikelon-design-system/assets/index.css').matchAll(/@import url\("([^"]+)"\)/g)) assert(fs.existsSync(path.join(assets, file)), `index.css imports missing ${file}`);
});

// Declarations ↔ JavaScript.
const exported = file => new Set([...read(file).matchAll(/^export (?:async )?(?:function|const|class|let) ([A-Za-z_$][\w$]*)/gm)].map(match => match[1]));
for (const name of ['dots', 'dots-element', 'player-element', 'motion', 'film']) check(`${name}.d.ts`, () => {
  const js = exported(`skills/mikelon-design-system/assets/${name}.js`);
  const dts = new Set([...read(`skills/mikelon-design-system/assets/${name}.d.ts`).matchAll(/^export (?:declare )?(?:function|const|class) ([A-Za-z_$][\w$]*)/gm)].map(match => match[1]));
  assert.deepEqual([...dts].sort(), [...js].sort());
});

// Custom elements manifest ↔ element.
check('custom-elements.json', () => {
  const manifest = JSON.parse(read('custom-elements.json'));
  const declaration = manifest.modules.flatMap(module => module.declarations).find(item => item.tagName === 'mcc-dots');
  assert(declaration, 'mcc-dots is not declared');
  const source = read('skills/mikelon-design-system/assets/dots-element.js');
  const spec = JSON.parse(source.match(/const SPEC = (\[[^\]]+\])/s)[1].replace(/'/g, '"'));
  assert.deepEqual(declaration.attributes.map(attribute => attribute.name).sort(), [...spec, 'label'].sort());
  const player = manifest.modules.flatMap(module => module.declarations).find(item => item.tagName === 'mcc-player');
  assert(player, 'mcc-player is not declared');
  const observed = JSON.parse(read('skills/mikelon-design-system/assets/player-element.js').match(/observedAttributes = (\[[^\]]+\])/)[1].replace(/'/g, '"'));
  assert.deepEqual(player.attributes.map(attribute => attribute.name).sort(), observed.sort());
});

// Version ↔ changelog.
check('changelog', () => assert(read('CHANGELOG.md').includes(`## ${pkg.version} `), `CHANGELOG.md has no "## ${pkg.version}" entry`));

if (failures.length) { console.error(failures.map(line => `✗ ${line}`).join('\n')); process.exit(1); }
console.log(`Passed: tokens match the CSS, ${targets.length} entry points exist and are published, types match exports, the element manifest matches, and ${pkg.version} is in the changelog.`);
