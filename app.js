(function () {
  'use strict';
  var A = window.Age, $ = function (id) { return document.getElementById(id); }, WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  var HM = ['Muharram', 'Safar', 'Rabi al-Awwal', 'Rabi al-Thani', 'Jumada al-Ula', 'Jumada al-Akhirah', 'Rajab', 'Shaban', 'Ramadan', 'Shawwal', 'Dhu al-Qadah', 'Dhu al-Hijjah'];
  function today() { var d = new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function pl(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function num(n) { return n.toLocaleString('en-US'); }
  $('to').value = today(); $('base').value = today();
  try { var saved = localStorage.getItem('age-calc-from'); if (saved) $('from').value = saved; } catch (e) {}
  function calc() {
    var f = $('from').value, t = $('to').value; $('err').textContent = ''; if (!f || !t) { $('out').hidden = true; return; }
    var d = A.diff(f, t); if (!d) { $('err').textContent = 'Please enter valid dates.'; $('out').hidden = true; return; }
    try { localStorage.setItem('age-calc-from', f); } catch (e) {}
    $('out').hidden = false; $('age').textContent = (d.negative ? 'In ' : '') + pl(d.years, 'year') + ', ' + pl(d.months, 'month') + ', ' + pl(d.days, 'day') + (d.negative ? ' from the end date' : '');
    var box = $('totals'); box.textContent = '';
    [['months', d.totalMonths], ['weeks', d.totalWeeks + (d.weekRemainder ? ' + ' + d.weekRemainder + 'd' : '')], ['days', d.totalDays], ['hours', d.totalDays * 24], ['minutes', d.totalDays * 1440]].forEach(function (x) { var el = document.createElement('div'), b = document.createElement('b'); b.textContent = typeof x[1] === 'number' ? num(x[1]) : x[1]; el.appendChild(b); el.appendChild(document.createTextNode(x[0])); box.appendChild(el); });
    if (d.negative) { $('next').textContent = 'The start date is after the end date.'; $('hijri').textContent = ''; return; }
    var n = A.nextBirthday(f, t); $('next').textContent = n.today && n.turning === 0 ? 'Both dates are the same day.' : n.today ? 'Happy birthday! 🎉 You are ' + n.turning + ' today.' : 'In ' + pl(n.inDays, 'day') + ', on ' + WD[n.weekday] + ' ' + n.date + ', you turn ' + n.turning + '.';
    var h = A.hijriAge(f, t); $('hijri').textContent = pl(h.years, 'year') + ', ' + pl(h.months, 'month') + ', ' + pl(h.days, 'day') + ' in lunar years. You were born on ' + h.birth.d + ' ' + HM[h.birth.m - 1] + ' ' + h.birth.y + ' AH.';
  }
  function add() { var r = A.addDays($('base').value, Math.round(+$('n').value || 0)); if (!r) { $('added').textContent = ''; return; } var w = new Date(r + 'T00:00:00Z').getUTCDay(); $('added').textContent = $('base').value + ' ' + (+$('n').value < 0 ? '−' : '+') + ' ' + pl(Math.abs(Math.round(+$('n').value || 0)), 'day') + ' = ' + WD[w] + ' ' + r; }
  ['from', 'to'].forEach(function (id) { $(id).addEventListener('input', calc); $(id).addEventListener('change', calc); });
  ['base', 'n'].forEach(function (id) { $(id).addEventListener('input', add); $(id).addEventListener('change', add); });
  $('todayBtn').onclick = function () { $('to').value = today(); calc(); };
  calc(); add();
})();
