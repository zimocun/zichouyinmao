// 藏历（时轮历 Phugpa 浦派）推算
// 公式与常数取自 Svante Janson《Tibetan Calendar Mathematics》，
// 与 tibetan-date-calculator（MIT）一致
(function () {
  var M0 = 2015501 + 4783 / 5656, M1 = 167025 / 5656, M2 = M1 / 30;
  var S0 = 743 / 804, S1 = 65 / 804, S2 = S1 / 30;
  var A0 = 475 / 3528, A1 = 253 / 3528, A2 = 1 / 28;
  var MOON = [0, 5, 10, 15, 19, 22, 24, 25], SUN = [0, 6, 10, 11];

  function frac(x) { return x - Math.floor(x); }
  function tab(x, t, q) {
    var p = 4 * q; x = ((x % p) + p) % p;
    var sign = 1; if (x >= 2 * q) { x -= 2 * q; sign = -1; }
    if (x > q) x = 2 * q - x;
    var i = Math.floor(x), f = x - i;
    return sign * (i >= q ? t[q] : t[i] + (t[i + 1] - t[i]) * f);
  }
  // 真月序号 n 的第 d 个太阴日结束时刻（儒略日）
  function trueDate(n, d) {
    var mean = n * M1 + d * M2 + M0;
    var moon = tab(28 * frac(n * A1 + d * A2 + A0), MOON, 7);
    var sun = tab(12 * frac(n * S1 + d * S2 + S0 - 0.25), SUN, 3);
    return mean + moon / 60 - sun / 60;
  }
  function jdOf(n, d) { return Math.floor(trueDate(n, d)); }
  // 第 x 个平月（x = 12*(Y-806)+M-3）对应的真月序号
  function nOf(x) { return Math.floor((67 * x + 78) / 65); }
  function jdn(y, m, d) {
    var a = Math.floor((14 - m) / 12), yy = y + 4800 - a, mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }

  // 公历日 → 藏历 {year: 藏历年数, wy: 起始公历年, month, leapMonth, day, leapDay}
  function fromYmd(y, m, d) {
    var jd = jdn(y, m, d), n = Math.floor((jd - M0) / M1) - 1;
    while (jdOf(n, 30) < jd) n++;
    while (jdOf(n, 0) >= jd) n--;
    var day = 1;
    while (jdOf(n, day) < jd) day++;
    var leapDay = jdOf(n, day) > jd;
    var x = Math.floor((65 * n - 78) / 67) - 1, leapMonth = false;
    while (nOf(x) < n) x++;
    if (nOf(x) > n) leapMonth = true; // 该真月是闰月（与下一平月同名）
    var wy = 806 + Math.floor((x + 2) / 12), month = ((x + 2) % 12 + 12) % 12 + 1;
    return { year: wy + 127, wy: wy, month: month, leapMonth: leapMonth, day: day, leapDay: leapDay };
  }

  var MN = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
  var DN = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十', '十一', '十二', '十三', '十四', '十五',
    '十六', '十七', '十八', '十九', '二十', '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'];

  // 每月殊胜日（功德加倍日）
  var MONTHLY = {
    1: ['禅定胜王佛节日', '百倍'],
    8: ['药师佛节日', '千倍'],
    10: ['莲师节日', '十万倍'],
    15: ['阿弥陀佛节日', '百万倍'],
    18: ['观音菩萨节日', '千万倍'],
    21: ['地藏王菩萨节日', '亿倍'],
    25: ['空行母节日', '十万倍'],
    30: ['释迦牟尼佛节日', '九亿倍']
  };
  // 年度大节（月-日）
  var YEARLY = {
    '1-1': '藏历新年',
    '1-15': '神变节（四大节日）',
    '4-7': '佛陀诞辰日',
    '4-15': '萨嘎达瓦节（四大节日）·佛成道、涅槃日',
    '6-4': '转法轮节（四大节日）',
    '6-10': '莲师诞辰日',
    '9-22': '天降日（四大节日）',
    '10-25': '宗喀巴大师圆寂日（燃灯节）'
  };
  var MONTHS = { 1: '神变月', 4: '萨嘎达瓦月' };

  function info(t) {
    var r = { days: [], fests: [], month: t.leapMonth ? '' : (MONTHS[t.month] || '') };
    var md = MONTHLY[t.day];
    if (md) r.days.push({ name: md[0], times: md[1], text: '作何善恶成' + md[1] });
    if (!t.leapMonth) {
      var y = YEARLY[t.month + '-' + t.day];
      if (y) r.fests.push(y);
    }
    return r;
  }

  function text(t) {
    return (t.leapMonth ? '闰' : '') + MN[t.month - 1] + '月' + DN[t.day - 1] + (t.leapDay ? '(重日)' : '');
  }

  window.Tib = { fromYmd: fromYmd, info: info, text: text, monthName: function (t) { return (t.leapMonth ? '闰' : '') + MN[t.month - 1] + '月'; } };
})();
