/* Shared finance math. Rates in inputs are percentages; ratio outputs are decimals. */
(function (root) {
  'use strict';
  function monthlyPayment(loan, ratePercent, years, interestOnly) {
    const r = ratePercent / 1200, n = years * 12;
    if (interestOnly) return loan * r;
    if (r === 0) return loan / n;
    return loan * r / -Math.expm1(-n * Math.log1p(r));
  }
  function loanMetrics({noi, loan, cost, rate, years, interestOnly}) {
    const monthly = loan !== null && rate !== null && (interestOnly || years !== null)
      ? monthlyPayment(loan, rate, years, interestOnly) : NaN;
    const annual = 12 * monthly;
    return {
      monthly, annual,
      dscr: noi !== null && annual > 0 ? noi / annual : NaN,
      ltc: loan !== null && cost !== null ? loan / cost : NaN,
      debtYield: noi !== null && loan !== null ? noi / loan : NaN
    };
  }
  function loanSizing({noi, cost, rate, years, interestOnly, minimumDscr, maximumLtcPercent, minimumDebtYieldPercent}) {
    const annualConstant = 12 * monthlyPayment(1, rate, years, interestOnly);
    const allowedService = noi / minimumDscr;
    const limits = {
      dscr: annualConstant === 0 ? Infinity : allowedService / annualConstant,
      ltc: cost * (maximumLtcPercent / 100),
      debtYield: noi / (minimumDebtYieldPercent / 100)
    };
    const maxLoan = Math.min(...Object.values(limits));
    const binding = Object.keys(limits).filter(key => Math.abs(limits[key] - maxLoan) < .005);
    return {annualConstant, allowedService, limits, maxLoan, binding};
  }
  function balanceAfterPayments(loan,ratePercent,years,paymentsMade,interestOnly) {
    if (interestOnly) return loan;
    const n=years*12, remaining=Math.max(0,n-paymentsMade), r=ratePercent/1200;
    if (r===0) return loan*remaining/n;
    return loan * Math.expm1(-remaining*Math.log1p(r)) / Math.expm1(-n*Math.log1p(r));
  }
  function irr(cashFlows) {
    if (!Array.isArray(cashFlows) || cashFlows.length<2 || !cashFlows.every(Number.isFinite) || cashFlows[0]>=0 || !cashFlows.slice(1).some(x=>x>0)) return null;
    const signs=cashFlows.filter(x=>x!==0).map(Math.sign);
    if(signs.slice(1).filter((sign,i)=>sign!==signs[i]).length!==1) return null;
    const npv=x=>cashFlows.reduce((pv,cf,t)=>pv+cf*Math.exp(-x*t),0);
    let lo=-36, hi=1;
    if (!(npv(lo)>0)) return null;
    while(npv(hi)>0 && hi<64) hi*=2;
    if (!(npv(hi)<=0)) return null;
    for(let i=0;i<105;i++){const mid=(lo+hi)/2;if(npv(mid)>0)lo=mid;else hi=mid;}
    return Math.expm1((lo+hi)/2);
  }
  root.CREFinance = Object.freeze({monthlyPayment,loanMetrics,loanSizing,balanceAfterPayments,irr});
})(globalThis);
