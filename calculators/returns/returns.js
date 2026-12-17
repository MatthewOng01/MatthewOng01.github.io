'use strict';
(() => {
  const {money,percent,text,init,read}=CREUI;
  const by=id=>document.getElementById(id);
  const labels=['price','noi','growth','hold','exit-cap','sale-cost','ltv','rate','years'];
  const fmt=value=>Number.isFinite(value)?money(value):'—';
  function multiple(cashFlows){
    const contributions=-cashFlows.reduce((sum,cf)=>sum+Math.min(0,cf),0);
    const distributions=cashFlows.reduce((sum,cf)=>sum+Math.max(0,cf),0);
    return contributions>0 ? distributions/contributions : NaN;
  }
  function update(){
    const io=by('mode').value==='io';
    by('years').disabled=io;
    const [price,noi,growth,hold,cap,selling,ltv,rate,amort]=labels.map(read);
    const good=[price,noi,growth,hold,cap,selling,ltv,rate].every(Number.isFinite)&&(io||Number.isFinite(amort))&&noi>=0;
    const body=by('schedule');
    body.replaceChildren();
    for(const id of ['sale','costs','payoff','equity-sale','u-initial','l-initial','u-irr','l-irr','u-multiple','l-multiple']) text(id,'—');
    text('irr-note','');
    text('validation',good?'':'Enter valid values. This sale model requires nonnegative Year 1 NOI.');
    if(!good) return;
    const loan=price*ltv/100;
    const years=io?1:amort;
    const annualPayment=12*CREFinance.monthlyPayment(loan,rate,years,io);
    const payoff=CREFinance.balanceAfterPayments(loan,rate,years,12*hold,io);
    const grossSale=noi*(1+growth/100)**hold/(cap/100);
    const costs=grossSale*(selling/100), netSale=grossSale-costs;
    const rows=[[0,null,null,-price,-(price-loan)]];
    for(let t=1;t<=hold;t++){
      const op=noi*(1+growth/100)**(t-1);
      const debt=io||t<=years?annualPayment:0;
      rows.push([t,op,debt,op+(t===hold?netSale:0),op-debt+(t===hold?netSale-payoff:0)]);
    }
    if(![grossSale,costs,netSale,payoff,...rows.flat().slice(5)].every(Number.isFinite)){
      text('validation','These inputs produce values outside the supported range.');
      return;
    }
    text('sale',fmt(grossSale)); text('costs',fmt(costs)); text('payoff',fmt(payoff)); text('equity-sale',fmt(netSale-payoff));
    let missing=false;
    for(const [stem,col] of [['u',3],['l',4]]){
      const flows=rows.map(row=>row[col]), ir=CREFinance.irr(flows), em=multiple(flows);
      text(stem+'-initial',fmt(-flows[0]));
      text(stem+'-irr',Number.isFinite(ir)?percent(ir):'N/A');
      text(stem+'-multiple',Number.isFinite(em)?em.toFixed(2)+'×':'N/A');
      if(!Number.isFinite(ir)) missing=true;
    }
    if(missing) text('irr-note','IRR is omitted when there is no unique conventional result.');
    for(const [t,op,debt,u,l] of rows){
      const row=document.createElement('tr');
      for(const [i,value] of [t,op,debt,u,l].entries()){
        const cell=document.createElement(i===0?'th':'td');
        if(i===0) cell.scope='row';
        cell.textContent=i===0?String(value):fmt(value);
        row.append(cell);
      }
      body.append(row);
    }
  }
  init('assumptions',update);
})();
