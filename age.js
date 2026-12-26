/* Exact date differences, next birthday and Hijri (tabular) age. Browser: window.Age. Node: require('./age.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Age = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var DAY = 864e5;
  function p(s) { var m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s); if (!m) return null; var y = +m[1], mo = +m[2], d = +m[3]; if (mo < 1 || mo > 12 || d < 1 || d > dim(y, mo)) return null; return { y: y, m: mo, d: d }; }
  function leap(y) { return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0; }
  function dim(y, m) { return [31, leap(y) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]; }
  function ms(o) { return Date.UTC(o.y, o.m - 1, o.d); }
  function iso(t) { return new Date(t).toISOString().slice(0, 10); }
  /** years, months, days between two dates (to >= from). Month ends clamp: Jan 31 + 1 month = Feb 28/29 */
  function diff(a, b) {
    var A = p(a), B = p(b); if (!A || !B) return null; var neg = ms(B) < ms(A); if (neg) { var t = A; A = B; B = t; }
    var y = B.y - A.y, m = B.m - A.m, d = B.d - A.d;
    if (d < 0) { m--; var pm = B.m - 1 || 12, py = B.m - 1 ? B.y : B.y - 1; d += dim(py, pm); if (A.d > dim(py, pm)) d = B.d; }
    if (m < 0) { y--; m += 12; }
    var days = Math.round((ms(B) - ms(A)) / DAY);
    return { years: y, months: m, days: d, totalDays: days, totalWeeks: Math.floor(days / 7), weekRemainder: days % 7, totalMonths: y * 12 + m, negative: neg };
  }
  /** next birthday on or after today; Feb 29 birthdays fall on Feb 28 in common years */
  function nextBirthday(birth, today) {
    var B = p(birth), T = p(today); if (!B || !T) return null;
    function on(y) { return { y: y, m: B.m, d: Math.min(B.d, dim(y, B.m)) }; }
    var n = on(T.y); if (ms(n) < ms(T)) n = on(T.y + 1);
    var t = ms(n); return { date: iso(t), inDays: Math.round((t - ms(T)) / DAY), turning: n.y - B.y, weekday: new Date(t).getUTCDay(), today: t === ms(T) };
  }
  // Tabular Islamic (civil) calendar, 30-year cycle
  function jdn(o) { var a = Math.floor((14 - o.m) / 12), y = o.y + 4800 - a, m = o.m + 12 * a - 3; return o.d + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045; }
  function toHijri(s) { var o = p(s); if (!o) return null; var l = jdn(o) - 1948440 + 10632, n = Math.floor((l - 1) / 10631); l = l - 10631 * n + 354; var j = Math.floor((10985 - l) / 5316) * Math.floor(50 * l / 17719) + Math.floor(l / 5670) * Math.floor(43 * l / 15238); l = l - Math.floor((30 - j) / 15) * Math.floor(17719 * j / 50) - Math.floor(j / 16) * Math.floor(15238 * j / 43) + 29; var m = Math.floor(24 * l / 709), d = l - Math.floor(709 * m / 24), y = 30 * n + j - 30; return { y: y, m: m, d: d }; }
  function hijriAge(birth, today) { var a = toHijri(birth), b = toHijri(today); if (!a || !b) return null; var y = b.y - a.y, m = b.m - a.m, d = b.d - a.d; if (d < 0) { m--; d += 30; } if (m < 0) { y--; m += 12; } return { years: y, months: m, days: d, birth: a }; }
  function addDays(s, n) { var o = p(s); return o ? iso(ms(o) + n * DAY) : null; }
  return { parse: p, leap: leap, diff: diff, nextBirthday: nextBirthday, toHijri: toHijri, hijriAge: hijriAge, addDays: addDays };
});
