#!/usr/bin/env node
// Runs the validator against the template and against broken copies of it.
// Usage: node tests/run-tests.js
'use strict';

const fs = require('fs');
const path = require('path');
const {spawnSync} = require('child_process');

const ROOT = path.join(__dirname, '..');
const TEMPLATE = path.join(ROOT, 'assets', 'stepper-template.html');
const VALIDATOR = path.join(ROOT, 'scripts', 'validate_stepper.js');
const OUT = path.join(__dirname, 'out');
const html = fs.readFileSync(TEMPLATE, 'utf8');

let failures = 0;

function validate(file, extra = []) {
  const res = spawnSync(process.execPath, [VALIDATOR, file, ...extra], {encoding: 'utf8'});
  return {code: res.status, output: (res.stdout || '') + (res.stderr || '')};
}

function expectPass(name, file, extra) {
  const res = validate(file, extra);
  report(name, res.code === 0, res.output);
}

function expectFail(name, file, needle, extra) {
  const res = validate(file, extra);
  report(name, res.code === 1 && res.output.includes(needle), res.output);
}

function report(name, ok, output) {
  console.log(`${ok ? 'pass' : 'FAIL'}  ${name}`);
  if (!ok) {
    failures++;
    console.log(output.trim().split('\n').map(l => '      ' + l).join('\n'));
  }
}

function broken(name, from, to) {
  if (!html.includes(from)) {
    throw new Error(`test "${name}" cannot find its target text in the template`);
  }
  const file = path.join(OUT, name + '.html');
  fs.writeFileSync(file, html.replace(from, to));
  return file;
}

function writeRepo(dir, shiftLines) {
  const write = (rel, lines) => {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), {recursive: true});
    fs.writeFileSync(full, lines.join('\n') + '\n');
  };
  const pad = n => Array.from({length: n}, (_, i) => `// line ${i + 1}`);
  write('src/orders/assign-warehouse.js', [
    ...pad(11 + shiftLines),
    'function assignWarehouses(orders) {',
    '  return orders.map(order => {',
    '    order.warehouse = warehouses.find(w => w.region_code.includes(order.region_code[0]))',
    '    return order',
    '  })',
    '}',
  ]);
  write('src/orders/delivery-quote.js', [
    ...pad(39),
    'const days = order.warehouse.delivery_days',
    'quote.text = `Arrives in ${days} days`',
  ]);
}

fs.rmSync(OUT, {recursive: true, force: true});
fs.mkdirSync(OUT, {recursive: true});

expectPass('template sample passes', TEMPLATE);

expectFail('unknown line key fails',
  broken('bad-key', "steps.push({on: ['map']", "steps.push({on: ['nope']"),
  'unknown line key "nope"');

expectFail('marked text missing from the line fails',
  broken('bad-mark', "text: 'order.region_code[0]'}", "text: 'order.region[0]'}"),
  'is not in line 14');

expectFail('fixed code landing on the wrong row fails',
  broken('bad-expected', 'return SCENARIO.table.rows.findIndex(r => r.id === record.warehouse_id);', 'return 0;'),
  'fixed code lands on row');

expectFail('em-dash fails',
  broken('em-dash', 'Code stepper</title>', 'Code stepper ' + String.fromCharCode(0x2014) + ' sample</title>'),
  'em-dash');

expectFail('scenario that never shows the bug fails',
  broken('no-bug', 'const ok = cur ? rows[i].region_code.includes(key) : rows[i].id === record.warehouse_id;', 'const ok = rows[i].id === record.warehouse_id;'),
  'no record shows the bug');

const repoOk = path.join(OUT, 'repo-ok');
writeRepo(repoOk, 0);
expectPass('--root passes when lines match the repo', TEMPLATE, ['--root', repoOk]);

const repoDrift = path.join(OUT, 'repo-drift');
writeRepo(repoDrift, 2);
expectFail('--root reports drifted line numbers', TEMPLATE, 'has drifted', ['--root', repoDrift]);

console.log(failures ? `\n${failures} test(s) failed` : '\nall tests passed');
process.exit(failures ? 1 : 0);
