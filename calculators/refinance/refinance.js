'use strict';
(function () {
  const { read, money, percent, text, init } = CREUI;
  const { monthlyPayment } = CREFinance;
  const fields = ['price','entry','growth','old-ltv','old-rate','term','old-years','cap','rate','years','dscr','ltv','fee'];
  const outputs = ['value','change','payoff','coverage','leverage','net','gap'];
  function update() {
    const io = document.getElementById('mode').value === 'io';
    for (const id of ['old-rate','term','old-years']) document.getElementById(id).disabled = io;
    const data = Object.fromEntries(fields.map(id => [id, read(id)]));
    const valid = fields.every(id => (io && ['old-rate','term','old-years'].includes(id)) || Number.isFinite(data[id]));
    text('validation', valid ? '' : 'Check the highlighted inputs to calculate a refinance gap.');
    if (!valid) {
      for (const id of outputs) { text(id,'—'); text(id+'-detail',''); }
      return;
    }
    const original = data.price * data['old-ltv'] / 100;
    const r = data['old-rate'] / 1200;
    const remaining = 12 * Math.max(0, data['old-years'] - data.term);
    const pv = r === 0 ? remaining : -Math.expm1(-remaining * Math.log1p(r)) / r;
    const payoff = io ? original : monthlyPayment(original,data['old-rate'],data['old-years'],false) * pv;
    const noi = data.price * data.entry / 100 * (1 + data.growth / 100);
    const value = noi / (data.cap / 100);
    const constant = 12 * monthlyPayment(1,data.rate,data.years,false);
    const allowed = noi / data.dscr;
    const coverage = allowed / constant;
    const leverage = value * data.ltv / 100;
    const gross = Math.min(coverage,leverage);
    const net = gross * (1-data.fee/100);
    const gap = Math.max(0,payoff-net);
    for (const [id, amount] of Object.entries({value,payoff,coverage,leverage,net,gap})) text(id,money(amount));
    text('change',percent(value / data.price - 1));
    text('change-detail',money(value)+' ÷ '+money(data.price)+' − 1');
    text('value-detail',money(noi)+' ÷ '+percent(data.cap/100));
    text('payoff-detail',io ? money(original)+' original balance' : money(original)+' original balance; '+remaining.toLocaleString('en-US')+' scheduled payments remaining');
    text('coverage-detail',money(allowed)+' allowed annual debt service ÷ '+percent(constant)+' annual mortgage constant');
    text('leverage-detail',money(value)+' × '+percent(data.ltv/100));
    const binding = Math.abs(coverage-leverage) < .005 ? 'DSCR and LTV tie' : coverage < leverage ? 'DSCR binds' : 'LTV binds';
    text('net-detail',money(gross)+' gross × (1 − '+percent(data.fee/100)+'); '+binding);
    text('gap-detail',money(payoff)+' payoff − '+money(net)+' net proceeds'+(net>payoff?'; '+money(net-payoff)+' excess proceeds':''));
  }
  init('assumptions',update);
})();
