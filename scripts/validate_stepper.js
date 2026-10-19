#!/usr/bin/env node
// Checks a code stepper page built from assets/stepper-template.html.
// Usage: node scripts/validate_stepper.js <page.html> [--root <repo>]
// With --root, every quoted code line must exist verbatim at its line number in that repo.
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const SCENARIO_START = '/* ---------- SCENARIO';
const RENDERER_START = '/* ---------- renderer';
const EM_DASH = String.fromCharCode(0x2014);

function fail(errors) {
  console.error('FAIL');
  errors.forEach(e => console.error('- ' + e));
  process.exit(1);
}

function parseArgs(argv) {
  const args = {page: null, root: null};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--root') {
      args.root = argv[i + 1];
      i++;
    } else {
      args.page = argv[i];
    }
  }
  return args;
}

function extractScript(html) {
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  return scripts.find(s => s.includes(SCENARIO_START)) || null;
}

function loadScenario(script) {
  const start = script.indexOf(SCENARIO_START);
  const end = script.indexOf(RENDERER_START);
  if (start < 0 || end < 0 || end < start) {
    return {error: 'SCENARIO and renderer markers not found in the page script'};
  }
  const block = script.slice(start, end);
  try {
    const scenario = vm.runInNewContext(block + '\n;SCENARIO;', {}, {timeout: 2000});
    return {scenario};
  } catch (e) {
    return {error: 'SCENARIO block does not run: ' + e.message};
  }
}

function lineText(line, mode) {
  return mode === 'fix' && line.fixed ? line.fixed : line.text;
}

function checkShape(S, errors) {
  if (!Array.isArray(S.files) || S.files.length === 0) {
    errors.push('SCENARIO.files is empty');
    return;
  }
  const keys = new Set();
  let fixedCount = 0;
  S.files.forEach(f => {
    if (!f.path) {
      errors.push('a file has no path');
    }
    (f.lines || []).forEach(l => {
      if (!Number.isInteger(l.n) || l.n < 1) {
        errors.push(`${f.path}: line "${String(l.text).slice(0, 40)}" has no valid line number`);
      }
      if (typeof l.text !== 'string') {
        errors.push(`${f.path}:${l.n} has no text`);
      }
      if (l.key) {
        if (keys.has(l.key)) {
          errors.push(`line key "${l.key}" is used twice`);
        }
        keys.add(l.key);
      }
      if (l.fixed) {
        fixedCount++;
      }
    });
  });
  if (fixedCount === 0) {
    errors.push('no line has a `fixed` version, so the Fixed code toggle shows nothing');
  }
  if (!S.table || !Array.isArray(S.table.rows) || S.table.rows.length === 0) {
    errors.push('SCENARIO.table.rows is empty');
  }
  if (!S.table || !Array.isArray(S.table.columns) || S.table.columns.length === 0) {
    errors.push('SCENARIO.table.columns is empty');
  }
  if (!Array.isArray(S.records) || S.records.length === 0) {
    errors.push('SCENARIO.records is empty');
  }
  if (typeof S.buildSteps !== 'function') {
    errors.push('SCENARIO.buildSteps is not a function');
  }
  if (typeof S.expected !== 'function') {
    errors.push('SCENARIO.expected is not a function');
  }
}

function checkSteps(S, errors) {
  const lineByKey = {};
  S.files.forEach(f => (f.lines || []).forEach(l => {
    if (l.key) {
      lineByKey[l.key] = l;
    }
  }));
  const rowCount = S.table.rows.length;
  const variants = S.variants && S.variants.length ? S.variants : [null];
  let total = 0;
  let bugShown = false;

  S.records.forEach(record => {
    variants.forEach(variant => {
      const where = `${record.label}${variant ? ' / ' + variant.label : ''}`;
      const expected = S.expected(record, variant);
      if (!Number.isInteger(expected) || expected < 0 || expected >= rowCount) {
        errors.push(`${where}: expected() returned ${expected}, not a row index`);
        return;
      }
      ['cur', 'fix'].forEach(mode => {
        let steps;
        try {
          steps = S.buildSteps(record, variant, mode);
        } catch (e) {
          errors.push(`${where} (${mode}): buildSteps threw ${e.message}`);
          return;
        }
        if (!Array.isArray(steps) || steps.length < 3) {
          errors.push(`${where} (${mode}): fewer than 3 steps`);
          return;
        }
        total += steps.length;
        let lastFinal = null;
        steps.forEach((st, i) => {
          const at = `${where} (${mode}) step ${i + 1}`;
          if (!st.expr || !st.caption) {
            errors.push(`${at}: missing expr or caption`);
          }
          (st.on || []).forEach(k => {
            if (!lineByKey[k]) {
              errors.push(`${at}: highlights unknown line key "${k}"`);
            }
          });
          if (st.mark) {
            const line = lineByKey[st.mark.key];
            if (!line) {
              errors.push(`${at}: marks unknown line key "${st.mark.key}"`);
            } else if (!lineText(line, mode).includes(st.mark.text)) {
              errors.push(`${at}: marked text "${st.mark.text}" is not in line ${line.n}`);
            }
          }
          if (st.scan !== undefined && (!Number.isInteger(st.scan) || st.scan < 0 || st.scan >= rowCount)) {
            errors.push(`${at}: scan ${st.scan} is outside the table`);
          }
          if (st.final) {
            if (st.scan === undefined) {
              errors.push(`${at}: final step has no scan row`);
            }
            lastFinal = st.scan;
          }
          if (/\b(undefined|NaN)\b/.test(String(st.expr) + String(st.caption))) {
            errors.push(`${at}: text contains undefined or NaN`);
          }
        });
        if (lastFinal === null) {
          errors.push(`${where} (${mode}): no step marks the result as final`);
        } else if (mode === 'fix' && lastFinal !== expected) {
          errors.push(`${where} (fix): fixed code lands on row ${lastFinal}, expected row ${expected}`);
        } else if (mode === 'cur' && lastFinal !== expected) {
          bugShown = true;
        }
      });
    });
  });
  if (!bugShown) {
    errors.push('no record shows the bug: current code lands on the expected row for every record');
  }
  return total;
}

function checkRoot(S, root, errors) {
  S.files.forEach(f => {
    const full = path.join(root, f.path);
    if (!fs.existsSync(full)) {
      errors.push(`${f.path} does not exist under ${root}`);
      return;
    }
    const fileLines = fs.readFileSync(full, 'utf8').split('\n');
    (f.lines || []).forEach(l => {
      if (l.text.trim().startsWith('// ...')) {
        return;
      }
      const actual = fileLines[l.n - 1];
      if (actual === undefined || actual.trimEnd() !== l.text.trimEnd()) {
        const found = fileLines.findIndex(x => x.trimEnd() === l.text.trimEnd());
        errors.push(found >= 0
          ? `${f.path}:${l.n} has drifted, that text is now at line ${found + 1}`
          : `${f.path}:${l.n} is not verbatim: "${l.text.trim().slice(0, 60)}"`);
      }
    });
  });
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.page) {
    console.error('Usage: node scripts/validate_stepper.js <page.html> [--root <repo>]');
    process.exit(2);
  }
  const html = fs.readFileSync(args.page, 'utf8');
  const errors = [];
  if (html.includes(EM_DASH)) {
    errors.push('the page contains an em-dash character');
  }
  const script = extractScript(html);
  if (!script) {
    fail(['no inline script with a SCENARIO block']);
  }
  try {
    new vm.Script(script);
  } catch (e) {
    fail(['page script does not parse: ' + e.message]);
  }
  const {scenario, error} = loadScenario(script);
  if (error) {
    fail([error]);
  }
  checkShape(scenario, errors);
  if (errors.length) {
    fail(errors);
  }
  const total = checkSteps(scenario, errors);
  if (args.root) {
    checkRoot(scenario, args.root, errors);
  }
  if (errors.length) {
    fail(errors);
  }
  console.log(`OK: ${scenario.records.length} records, ${total} steps checked${args.root ? ', code lines verified against ' + args.root : ''}`);
}

main();
