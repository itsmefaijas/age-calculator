(function () {
  'use strict';
  var A = window.Age, $ = function (id) { return document.getElementById(id); }, WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var HM = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah'];
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function pl(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function num(n) { return n.toLocaleString('en-US'); }
  $('to').value = today(); $('base').value = today();
  try { var saved = localStorage.getItem('age-calc-from'); if (saved) $('from').value = saved; } catch (e) {}
  var MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function nice(iso) { var p = iso.split('-'); return +p[2] + ' ' + MON[+p[1] - 1] + ' ' + p[0]; }
  function grid(box, items) { box.textContent = ''; items.forEach(function (x) { var el = document.createElement('div'), b = document.createElement('b'); b.textContent = x[1]; el.appendChild(b); el.appendChild(document.createTextNode(x[0])); box.appendChild(el); }); }
  var people = (function () { try { return JSON.parse(localStorage.getItem('age-calc-people')) || []; } catch (e) { return []; } })();
  function renderPeople() { var ul = $('people'), t = today(); ul.textContent = ''; A.upcoming(people, t).forEach(function (x) { var li = document.createElement('li'), sp = document.createElement('span'), del = document.createElement('button'); sp.textContent = x.name + ' · ' + x.age + ' years · ' + (x.next.today ? '🎉 birthday today!' : 'turns ' + x.next.turning + ' in ' + pl(x.next.inDays, 'day') + ' (' + WD[x.next.weekday] + ' ' + nice(x.next.date) + ')'); if (x.next.inDays <= 7) li.className = 'soon'; del.type = 'button'; del.textContent = '✕'; del.setAttribute('aria-label', 'Remove ' + x.name); del.onclick = function () { people = people.filter(function (y) { return !(y.name === x.name && y.dob === x.dob); }); try { localStorage.setItem('age-calc-people', JSON.stringify(people)); } catch (e) {} renderPeople(); }; li.appendChild(sp); li.appendChild(del); ul.appendChild(li); }); if (!people.length) ul.appendChild(Object.assign(document.createElement('li'), { textContent: 'Add people to see whose birthday comes next.' })); }
  $('pf').onsubmit = function (e) { e.preventDefault(); var n = $('pName').value.trim(), d = $('pDob').value; if (!n || !A.parse(d)) return; people.push({ name: n.slice(0, 40), dob: d }); try { localStorage.setItem('age-calc-people', JSON.stringify(people)); } catch (x) {} $('pName').value = ''; $('pDob').value = ''; renderPeople(); };
  var summary = '';
  function calc() {
    var f = $('from').value, t = $('to').value; $('err').textContent = ''; if (!f || !t) { $('out').hidden = true; return; }
    var d = A.diff(f, t); if (!d) { $('err').textContent = 'Please enter valid dates.'; $('out').hidden = true; return; }
    try { localStorage.setItem('age-calc-from', f); } catch (e) {}
    $('out').hidden = false; $('age').textContent = (d.negative ? 'In ' : '') + pl(d.years, 'year') + ', ' + pl(d.months, 'month') + ', ' + pl(d.days, 'day') + (d.negative ? ' from the end date' : '');
    var box = $('totals'); box.textContent = '';
    [['months', d.totalMonths], ['weeks', d.totalWeeks + (d.weekRemainder ? ' + ' + d.weekRemainder + 'd' : '')], ['days', d.totalDays], ['hours', d.totalDays * 24], ['minutes', d.totalDays * 1440]].forEach(function (x) { var el = document.createElement('div'), b = document.createElement('b'); b.textContent = typeof x[1] === 'number' ? num(x[1]) : x[1]; el.appendChild(b); el.appendChild(document.createTextNode(x[0])); box.appendChild(el); });
    if (d.negative) { $('next').textContent = 'The start date is after the end date.'; $('hijri').textContent = ''; return; }
    var n = A.nextBirthday(f, t); $('next').textContent = n.today && n.turning === 0 ? 'Both dates are the same day.' : n.today ? 'Happy birthday! 🎉 You are ' + n.turning + ' today.' : 'In ' + pl(n.inDays, 'day') + ', on ' + WD[n.weekday] + ' ' + n.date + ', you turn ' + n.turning + '.';
    var bw = new Date(f + 'T00:00:00Z').getUTCDay(), by = +f.slice(0, 4); $('born').textContent = 'Born on a ' + WD[bw] + ' · star sign ' + A.zodiac(f) + ' · Chinese zodiac: year of the ' + A.chinese(by) + (/-0[12]-/.test(f) ? ' (if born before Chinese New Year, the ' + A.chinese(by - 1) + ')' : '');
    var ls = A.lifeStats(d.totalDays); grid($('life'), [['heartbeats', num(ls.heartbeats)], ['breaths', num(ls.breaths)], ['years asleep', ls.sleepYears], ['full moons', num(ls.fullMoons)], ['seasons', num(ls.seasons)], ['birthdays', num(d.years)]]);
    grid($('planets'), A.planets(d.totalDays).map(function (x) { return [x.planet + ' years', x.age]; }));
    var ml = $('miles'); ml.textContent = ''; var nextShown = false; A.milestones(f).forEach(function (m) { var li = document.createElement('li'), past = m.date <= t; li.className = past ? 'past' : !nextShown ? 'nextm' : ''; if (!past && !nextShown) nextShown = true; li.textContent = (past ? '✓ ' : '') + m.label + ': ' + WD[new Date(m.date + 'T00:00:00Z').getUTCDay()] + ' ' + nice(m.date) + (past ? '' : ' (in ' + pl(A.diff(t, m.date).totalDays, 'day') + ')'); ml.appendChild(li); });
    var wd = A.workdays(f, t, $('wk').value.split(',').map(Number)); $('wdays').textContent = num(wd) + ' working days from ' + nice(f) + ' up to ' + nice(t) + ' (the end date not counted).';
    var hn = A.nextHijriBirthday(f, t); $('hnext').textContent = hn ? 'Next Hijri birthday: ' + WD[new Date(hn.date + 'T00:00:00Z').getUTCDay()] + ' ' + nice(hn.date) + ', in ' + pl(hn.inDays, 'day') + ' (turning ' + hn.turning + ' in lunar years).' : '';
    summary = 'Age on ' + nice(t) + ': ' + $('age').textContent + '\n' + num(d.totalDays) + ' days · ' + num(d.totalWeeks) + ' weeks · ' + num(d.totalMonths) + ' months\n' + $('next').textContent;
    var h = A.hijriAge(f, t); $('hijri').textContent = pl(h.years, 'year') + ', ' + pl(h.months, 'month') + ', ' + pl(h.days, 'day') + ' in lunar years. You were born on ' + h.birth.d + ' ' + HM[h.birth.m - 1] + ' ' + h.birth.y + ' AH.';
  }
  function add() { var yy = Math.round(+$('ny').value || 0), mm = Math.round(+$('nm').value || 0), dd = Math.round(+$('n').value || 0), r = A.addPeriod($('base').value, yy, mm, dd); if (!r) { $('added').textContent = ''; return; } var w = new Date(r + 'T00:00:00Z').getUTCDay(), parts = []; if (yy) parts.push(pl(yy, 'year')); if (mm) parts.push(pl(mm, 'month')); if (dd || !parts.length) parts.push(pl(dd, 'day')); $('added').textContent = nice($('base').value) + ' + ' + parts.join(', ') + ' = ' + WD[w] + ' ' + nice(r) + (WD[w] === 'Friday' || WD[w] === 'Saturday' ? ' (a Gulf weekend day)' : ''); }
  ['from', 'to'].forEach(function (id) { $(id).addEventListener('input', calc); $(id).addEventListener('change', calc); });
  $('wk').onchange = calc;
  $('copySum').onclick = function () { (navigator.clipboard ? navigator.clipboard.writeText(summary) : Promise.reject()).then(function () { $('cmsg').textContent = 'Copied.'; }, function () { $('cmsg').textContent = summary; }); };
  ['base', 'n', 'ny', 'nm'].forEach(function (id) { $(id).addEventListener('input', add); $(id).addEventListener('change', add); });
  $('todayBtn').onclick = function () { $('to').value = today(); calc(); };
  calc(); add(); renderPeople();
})();
