import assert from 'node:assert/strict';
import { csvEscapeField, csvSplitLine, csvSerializeLine } from '../src/index.js';

let passed = 0;
let failed = 0;
const failures: string[] = [];

function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`  ✓ ${name}`);
  } catch (err: any) {
    failed++;
    failures.push(`  ✗ ${name}: ${err?.message ?? err}`);
    console.log(`  ✗ ${name}: ${err?.message ?? err}`);
  }
}

console.log('\nmicro-csv-rfc4180 tests\n');

// ---------------------------------------------------------------------------
// csvEscapeField
// ---------------------------------------------------------------------------

test('plain value is returned as-is', () => {
  assert.strictEqual(csvEscapeField('hello'), 'hello');
});

test('empty string is returned as-is', () => {
  assert.strictEqual(csvEscapeField(''), '');
});

test('value with comma is quoted', () => {
  assert.strictEqual(csvEscapeField('a,b'), '"a,b"');
});

test('value with double-quote is quoted and quote is doubled', () => {
  assert.strictEqual(csvEscapeField('say "hi"'), '"say ""hi"""');
});

test('value with newline is quoted', () => {
  assert.strictEqual(csvEscapeField('line1\nline2'), '"line1\nline2"');
});

test('value with carriage return is quoted', () => {
  assert.strictEqual(csvEscapeField('a\rb'), '"a\rb"');
});

test('value with both comma and quote is handled', () => {
  assert.strictEqual(csvEscapeField('a,"b"'), '"a,""b"""');
});

// ---------------------------------------------------------------------------
// csvSplitLine
// ---------------------------------------------------------------------------

test('splits simple unquoted line', () => {
  assert.deepEqual(csvSplitLine('a,b,c'), ['a', 'b', 'c']);
});

test('splits single field', () => {
  assert.deepEqual(csvSplitLine('hello'), ['hello']);
});

test('splits empty string into one empty field', () => {
  assert.deepEqual(csvSplitLine(''), ['']);
});

test('handles trailing comma', () => {
  const result = csvSplitLine('a,b,');
  assert.strictEqual(result[0], 'a');
  assert.strictEqual(result[1], 'b');
  // trailing comma produces empty last field
  assert.strictEqual(result[2], '');
});

test('handles quoted field with comma inside', () => {
  assert.deepEqual(csvSplitLine('"a,b",c'), ['a,b', 'c']);
});

test('handles quoted field with doubled quote', () => {
  assert.deepEqual(csvSplitLine('"say ""hi""",next'), ['say "hi"', 'next']);
});

test('handles all-quoted line', () => {
  assert.deepEqual(csvSplitLine('"foo","bar","baz"'), ['foo', 'bar', 'baz']);
});

test('handles mixed quoted and unquoted', () => {
  assert.deepEqual(csvSplitLine('plain,"with,comma",end'), ['plain', 'with,comma', 'end']);
});

test('handles empty quoted field', () => {
  assert.deepEqual(csvSplitLine('"",b'), ['', 'b']);
});

test('handles numeric-looking values', () => {
  assert.deepEqual(csvSplitLine('1,2,3'), ['1', '2', '3']);
});

// ---------------------------------------------------------------------------
// csvSerializeLine
// ---------------------------------------------------------------------------

test('serializes plain fields joined by commas', () => {
  assert.strictEqual(csvSerializeLine(['a', 'b', 'c']), 'a,b,c');
});

test('serializes empty array to empty string', () => {
  assert.strictEqual(csvSerializeLine([]), '');
});

test('serializes field with comma by quoting it', () => {
  assert.strictEqual(csvSerializeLine(['a,b', 'c']), '"a,b",c');
});

test('serializes field with quote by doubling it', () => {
  assert.strictEqual(csvSerializeLine(['say "hi"']), '"say ""hi"""');
});

// ---------------------------------------------------------------------------
// Round-trip
// ---------------------------------------------------------------------------

test('round-trip: serialize then split returns original values', () => {
  const original = ['hello', 'world, earth', 'say "hi"', '', '42'];
  const line = csvSerializeLine(original);
  const recovered = csvSplitLine(line);
  assert.deepEqual(recovered, original);
});

test('round-trip: values with newlines survive escape/split cycle', () => {
  const val = 'line1\nline2';
  const escaped = csvEscapeField(val);
  // Splitting a quoted field with embedded newline (single field, no comma separator)
  const recovered = csvSplitLine(escaped);
  assert.strictEqual(recovered[0], val);
});

// ---------------------------------------------------------------------------
// Summary
// ---------------------------------------------------------------------------

console.log('');
if (failed > 0) {
  for (const f of failures) console.log(f);
  console.log(`\n✗ ${failed} test(s) failed, ${passed} passed\n`);
  process.exit(1);
} else {
  console.log(`✓ All ${passed} tests passed\n`);
}
