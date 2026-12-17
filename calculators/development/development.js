'use strict';
(() => {
  const { money, percent, text, init, read } = CREUI;
  function update() {
    const [noi, base, cap, draw, rate, construction, lease] =
      ['noi', 'base', 'cap', 'draw', 'rate', 'construction', 'lease'].map(read);
    const rows = ['carry', 'cost', 'yield', 'spread', 'value', 'profit', 'poc'];
    if (![noi, base, cap, draw, rate, construction, lease].every(Number.isFinite)) {
      text('validation', 'Check the highlighted inputs.');
      for (const name of rows) {
        text(name + '-output', '—');
        text(name + '-detail', '—');
      }
      return;
    }
    text('validation', '');
    const weightedMonths = construction / 2 + lease;
    const carry = draw * rate / 100 * weightedMonths / 12;
    const cost = base + carry, yieldOnCost = noi / cost;
    const spread = Math.round((yieldOnCost - cap / 100) * 10000);
    const value = noi / (cap / 100), profit = value - cost;
    const results = {
      carry: [money(carry), money(draw) + ' × ' + percent(rate / 100) + ' × ' + weightedMonths + ' ÷ 12'],
      cost: [money(cost), money(base) + ' + ' + money(carry)],
      yield: [percent(yieldOnCost), money(noi) + ' ÷ ' + money(cost)],
      spread: [(spread > 0 ? '+' : '') + spread + ' bp', percent(yieldOnCost) + ' − ' + percent(cap / 100)],
      value: [money(value), money(noi) + ' ÷ ' + percent(cap / 100)],
      profit: [money(profit), money(value) + ' − ' + money(cost)],
      poc: [percent(profit / cost), money(profit) + ' ÷ ' + money(cost)]
    };
    for (const name of rows) {
      text(name + '-output', results[name][0]);
      text(name + '-detail', results[name][1]);
    }
  }
  init('assumptions', update);
})();
