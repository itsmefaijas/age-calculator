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
test('add periods and working days', () => {
  assert.equal(A.addPeriod('2026-01-31', 0, 1, 0), '2026-02-28'); assert.equal(A.addPeriod('2024-02-29', 1, 0, 0), '2025-02-28'); assert.equal(A.addPeriod('2026-12-27', 2, 3, 10), '2029-04-06'); assert.equal(A.addPeriod('2026-03-31', 0, -1, 0), '2026-02-28');
  // Sun Dec 27 2026 .. Sun Jan 3 2027 (7 days), Fri+Sat off = 5
  assert.equal(A.workdays('2026-12-27', '2027-01-03', [5, 6]), 5); assert.equal(A.workdays('2026-12-27', '2027-01-03', [0, 6]), 5); assert.equal(A.workdays('2027-01-03', '2026-12-27', [5]), -6);
});
test('milestones, planets, signs, stats', () => {
  const m = A.milestones('1995-06-15'); assert.ok(m.some(x => x.label === '10,000 days old' && x.date === '2022-10-31')); assert.ok(m.some(x => x.label === '1 billion seconds old' && x.date === '2027-02-21'));
  assert.equal(A.planets(365.25)[2].age, 0.53); assert.equal(A.zodiac('1995-06-15'), 'Gemini'); assert.equal(A.zodiac('1990-12-25'), 'Capricorn'); assert.equal(A.zodiac('1990-01-19'), 'Capricorn'); assert.equal(A.zodiac('1990-01-20'), 'Aquarius');
  assert.equal(A.chinese(2024), 'Dragon'); assert.equal(A.chinese(1995), 'Pig');
  const s = A.lifeStats(1); assert.equal(s.heartbeats, 115200); assert.equal(s.fullMoons, 0);
});
test('hijri round trip and hijri birthday, family list', () => {
  ['2026-12-26', '2023-03-23', '1995-06-15', '2000-02-29'].forEach(d => { const h = A.toHijri(d); assert.equal(A.fromHijri(h.y, h.m, h.d), d); });
  const n = A.nextHijriBirthday('1995-06-15', '2026-12-27'); assert.ok(n.date >= '2026-12-27' && n.inDays <= 355); assert.equal(n.turning, A.toHijri(n.date).y - A.toHijri('1995-06-15').y);
  const up = A.upcoming([{ name: 'A', dob: '1990-06-01' }, { name: 'B', dob: '2010-01-05' }], '2026-12-27'); assert.deepEqual(up.map(x => x.name), ['B', 'A']); assert.equal(up[0].age, 16);
});
