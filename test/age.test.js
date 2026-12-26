const test = require('node:test');
const assert = require('node:assert/strict');
const A = require('../age.js');
test('exact differences', () => {
  const d = A.diff('1995-06-15', '2026-12-26'); assert.deepEqual([d.years, d.months, d.days], [31, 6, 11]);
  assert.deepEqual(['years', 'months', 'days'].map(k => A.diff('2026-01-31', '2026-03-01')[k]), [0, 1, 1]);
  assert.equal(A.diff('2024-02-29', '2025-02-28').years, 0); assert.equal(A.diff('2024-02-29', '2025-03-01').years, 1);
  assert.equal(A.diff('2026-12-26', '2026-12-26').totalDays, 0); assert.equal(A.diff('2000-01-01', '2001-01-01').totalDays, 366);
  assert.ok(A.diff('2027-01-01', '2026-01-01').negative); assert.equal(A.diff('2026-02-30', '2026-03-01'), null);
});
test('next birthday', () => {
  assert.deepEqual(A.nextBirthday('1995-06-15', '2026-12-26'), { date: '2027-06-15', inDays: 171, turning: 32, weekday: 2, today: false });
  assert.equal(A.nextBirthday('2000-02-29', '2027-01-01').date, '2027-02-28'); assert.equal(A.nextBirthday('2000-02-29', '2027-03-01').date, '2028-02-29');
  assert.ok(A.nextBirthday('1990-12-26', '2026-12-26').today);
});
test('hijri', () => {
  assert.deepEqual(A.toHijri('2026-12-26'), { y: 1448, m: 7, d: 16 });
  assert.deepEqual(A.toHijri('2023-03-23'), { y: 1444, m: 9, d: 1 });
  const h = A.hijriAge('1995-06-15', '2026-12-26'); assert.equal(h.years, 32); // lunar years are shorter
});
