/* Shared field validation, number formatting, and calculator form updates. */
(function (root) {
  'use strict';
  const currency = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
  const ratio = new Intl.NumberFormat('en-US',{style:'percent',minimumFractionDigits:2,maximumFractionDigits:2});
  const byId = id => document.getElementById(id);
  function read(id) {
    const field = byId(id);
    const valid = field.disabled || (field.validity.valid && Number.isFinite(field.valueAsNumber));
    field.setAttribute('aria-invalid',String(!valid));
    return valid && !field.disabled ? field.valueAsNumber : null;
  }
  function money(value) { return Number.isFinite(value) ? currency.format(value) : '—'; }
  function percent(value) { return Number.isFinite(value) ? ratio.format(value) : '—'; }
  function text(id,value) { byId(id).textContent = value; }
  function init(formId, update) {
    const form = byId(formId);
    form.addEventListener('input',update);
    form.addEventListener('change',update);
    form.addEventListener('reset',()=>setTimeout(update,0));
    form.addEventListener('submit',event=>event.preventDefault());
    update();
  }
  root.CREUI = Object.freeze({byId, read, money, percent, text, init});
})(globalThis);
