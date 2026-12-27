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
  /** add years, months and days; month ends clamp (Jan 31 + 1 month = Feb 28/29) */
  function addPeriod(s, yy, mm, dd) { var o = p(s); if (!o) return null; var t = o.y * 12 + (o.m - 1) + (yy || 0) * 12 + (mm || 0), y = Math.floor(t / 12), m = t - y * 12 + 1; return iso(Date.UTC(y, m - 1, Math.min(o.d, dim(y, m))) + (dd || 0) * DAY); }
  /** working days from a (counted) up to b (not counted); weekend = weekday numbers 0=Sun..6=Sat */
  function workdays(a, b, weekend) { var A = p(a), B = p(b); if (!A || !B) return null; weekend = weekend || [5, 6]; var s = ms(A), e = ms(B), sign = 1; if (e < s) { var t = s; s = e; e = t; sign = -1; } var n = 0; for (var x = s; x < e; x += DAY) if (weekend.indexOf(new Date(x).getUTCDay()) < 0) n++; return n * sign; }
  /** fun round-number days in a life */
  function milestones(birth) { var o = p(birth); if (!o) return []; var b = ms(o), out = []; [1000, 5000, 10000, 15000, 20000, 25000, 30000].forEach(function (n) { out.push({ label: n.toLocaleString('en-US') + ' days old', date: iso(b + n * DAY) }); }); [500, 1000, 2000, 3000].forEach(function (n) { out.push({ label: n.toLocaleString('en-US') + ' weeks old', date: iso(b + n * 7 * DAY) }); }); out.push({ label: '1 billion seconds old', date: iso(b + 1e12) }); out.push({ label: '2 billion seconds old', date: iso(b + 2e12) }); [100, 500].forEach(function (n) { out.push({ label: n + ' months old', date: addPeriod(birth, 0, n, 0) }); }); return out.sort(function (x, y) { return x.date < y.date ? -1 : 1; }); }
  var PLANETS = [['Mercury', 87.969], ['Venus', 224.701], ['Mars', 686.98], ['Jupiter', 4332.59], ['Saturn', 10759.22], ['Uranus', 30688.5], ['Neptune', 60182]];
  function planets(totalDays) { return PLANETS.map(function (x) { return { planet: x[0], age: Math.round(totalDays / x[1] * 100) / 100 }; }); }
  var SIGNS = [['Capricorn', 120], ['Aquarius', 219], ['Pisces', 320], ['Aries', 420], ['Taurus', 521], ['Gemini', 621], ['Cancer', 722], ['Leo', 823], ['Virgo', 923], ['Libra', 1023], ['Scorpio', 1122], ['Sagittarius', 1222], ['Capricorn', 1232]];
  /** western star sign by month and day */
  function zodiac(s) { var o = p(s); if (!o) return null; var k = o.m * 100 + o.d; for (var i = 0; i < SIGNS.length; i++) if (k < SIGNS[i][1]) return SIGNS[i][0]; return 'Capricorn'; }
  var ANIMALS = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
  /** Chinese zodiac animal by Gregorian year (the Chinese year starts in Jan or Feb) */
  function chinese(y) { return ANIMALS[((y - 2020) % 12 + 12) % 12]; }
  /** rough life numbers from days lived */
  function lifeStats(days) { var min = days * 1440; return { heartbeats: Math.round(min * 80), breaths: Math.round(min * 16), sleepYears: Math.round(days / 3 / 365.25 * 10) / 10, fullMoons: Math.floor(days / 29.530588), seasons: Math.floor(days / 91.31) }; }
  /** tabular Hijri date to Gregorian YYYY-MM-DD */
  function fromHijri(y, m, d) { var jd = Math.floor((11 * y + 3) / 30) + 354 * y + 30 * m - Math.floor((m - 1) / 2) + d + 1948440 - 385, l = jd + 68569, n = Math.floor(4 * l / 146097); l = l - Math.floor((146097 * n + 3) / 4); var i = Math.floor(4000 * (l + 1) / 1461001); l = l - Math.floor(1461 * i / 4) + 31; var j = Math.floor(80 * l / 2447), dd = l - Math.floor(2447 * j / 80); l = Math.floor(j / 11); var mm = j + 2 - 12 * l, yy = 100 * (n - 49) + i + l; return iso(Date.UTC(yy, mm - 1, dd)); }
  /** next birthday in the Hijri calendar (same Hijri day and month; day 30 falls back to 29) */
  function nextHijriBirthday(birth, today) { var b = toHijri(birth), t = toHijri(today); if (!b || !t) return null; for (var y = t.y; y <= t.y + 2; y++) { var dd = b.d, g = fromHijri(y, b.m, dd); if (dd === 30 && toHijri(g).m !== b.m) g = fromHijri(y, b.m, 29); if (g >= today) return { date: g, turning: y - b.y, inDays: Math.round((ms(p(g)) - ms(p(today))) / DAY) }; } return null; }
  /** people saved with names: sorted by the soonest birthday */
  function upcoming(people, today) { return people.map(function (x) { var n = nextBirthday(x.dob, today), d = diff(x.dob, today); return n && d ? { name: x.name, dob: x.dob, age: d.years, next: n } : null; }).filter(Boolean).sort(function (a, b) { return a.next.inDays - b.next.inDays; }); }
  return { addPeriod: addPeriod, workdays: workdays, milestones: milestones, planets: planets, zodiac: zodiac, chinese: chinese, lifeStats: lifeStats, fromHijri: fromHijri, nextHijriBirthday: nextHijriBirthday, upcoming: upcoming, parse: p, leap: leap, diff: diff, nextBirthday: nextBirthday, toHijri: toHijri, hijriAge: hijriAge, addDays: addDays };
});
