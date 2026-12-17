'use strict';
const {byId:$, read:number, money:cash, percent:pct, text:show, init}=globalThis.CREUI;
const multiple=new Intl.NumberFormat('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
function updateMetrics(){
  const io=$('mode').value==='io';$('years').disabled=io;
  show('term-hint',io?'Not used for interest-only':'Payment schedule, not maturity');
  const noi=number('noi'), loan=number('loan'), cost=number('cost'), rate=number('rate'), years=number('years');
  const valid=[noi,loan,cost,rate].every(x=>x!==null)&&(io||years!==null);
  show('validation',valid?'':'Check the highlighted inputs. Use positive loan and cost values, a nonnegative rate, and 1–50 whole amortization years.');
  const {monthly:m,annual:service,dscr:coverage,ltc,debtYield:dy}=CREFinance.loanMetrics({noi,loan,cost,rate,years,interestOnly:io});
  const hasService=Number.isFinite(service);
  show('annual',hasService?cash(service)+'/yr':'—');
  show('payment-note',hasService?(io?cash(loan)+' × '+pct(rate/100)+' · '+cash(m)+'/mo':cash(m)+'/mo × 12'):'Monthly payment × 12');
  show('dscr',Number.isFinite(coverage)?multiple.format(coverage)+'×':'—');
  show('ltc',Number.isFinite(ltc)?pct(ltc):'—');
  show('dy',Number.isFinite(dy)?pct(dy):'—');
  show('dscr-math',Number.isFinite(coverage)?cash(noi)+' ÷ '+cash(service):service===0?'Not defined: no scheduled debt service.':'—');
  show('ltc-math',Number.isFinite(ltc)?cash(loan)+' ÷ '+cash(cost):'—');
  show('dy-math',Number.isFinite(dy)?cash(noi)+' ÷ '+cash(loan):'—');
}
function updateSizing(){
  const io=$('mode').value==='io';
  $('years').disabled=io;
  show('term-hint',io?'Not used for interest-only':'Payment schedule, not maturity');
  const noi=number('noi'),cost=number('cost'),rate=number('rate'),years=number('years'),
    minimumDscr=number('minimum-dscr'),maximumLtcPercent=number('maximum-ltc'),minimumDebtYieldPercent=number('minimum-dy');
  const valid=[noi,cost,rate,minimumDscr,maximumLtcPercent,minimumDebtYieldPercent].every(v=>v!==null)&&(io||years!==null);
  show('validation',valid?'':'Check the highlighted inputs to calculate loan limits.');
  const result=valid?CREFinance.loanSizing({noi,cost,rate,years,interestOnly:io,minimumDscr,maximumLtcPercent,minimumDebtYieldPercent}):null;
  const names={dscr:'DSCR',ltc:'LTC',debtYield:'Debt yield'};
  const ids={dscr:'dscr',ltc:'ltc',debtYield:'dy'};
  show('max-loan',result&&Number.isFinite(result.maxLoan)?cash(result.maxLoan):'—');
  show('binding',result&&result.binding.length?'Binding: '+result.binding.map(key=>names[key]).join(' and '):'—');
  for (const [key,id] of Object.entries(ids)){
    const limit=result?.limits[key];
    show(id+'-limit',Number.isFinite(limit)?cash(limit):limit===Infinity?'No cap':'—');
    $(id+'-row').dataset.binding=String(!!result?.binding.includes(key));
  }
  show('dscr-detail',result?result.annualConstant===0?'No scheduled debt service at 0% interest-only.':cash(result.allowedService)+' ÷ '+pct(result.annualConstant)+' annual mortgage constant':'—');
  show('ltc-detail',result?cash(cost)+' × '+pct(maximumLtcPercent/100):'—');
  show('dy-detail',result?cash(noi)+' ÷ '+pct(minimumDebtYieldPercent/100):'—');
}
const update=document.body.dataset.tool==='sizing'?updateSizing:updateMetrics;
init('assumptions',update);
