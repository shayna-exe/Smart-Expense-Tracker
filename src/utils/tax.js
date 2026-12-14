// Income tax estimate for an individual under the Indian tax rules.
// It is an estimate for planning, not tax advice. It ignores surcharge (income above
// Rs 50 lakh) and special cases. Check the current slabs on incometax.gov.in.

import { fyStartISO } from "./storage";

// [upper limit of the slab, rate]
export const NEW_SLABS = [
  [400000, 0], [800000, 0.05], [1200000, 0.1], [1600000, 0.15],
  [2000000, 0.2], [2400000, 0.25], [Infinity, 0.3],
];
export const OLD_SLABS = [[250000, 0], [500000, 0.05], [1000000, 0.2], [Infinity, 0.3]];

export const NEW_STANDARD_DEDUCTION = 75000;
export const OLD_STANDARD_DEDUCTION = 50000;
export const CAP_80C = 150000;
export const CAP_NPS_EXTRA = 50000; // 80CCD(1B)
export const CAP_80D = 25000; // self and family, below 60
export const CESS = 0.04;

function slabTax(taxable, slabs) {
  let tax = 0;
  let previous = 0;
  for (const [limit, rate] of slabs) {
    if (taxable > previous) tax += (Math.min(taxable, limit) - previous) * rate;
    previous = limit;
  }
  return tax;
}

/**
 * gross: yearly income before deductions
 * regime: "new" or "old"
 * deductions: { c80, d80, nps, other } (only used by the old regime)
 */
export function estimateTax({ gross, regime, deductions = {} }) {
  const income = Math.max(0, Number(gross) || 0);
  let taxable;
  let tax;

  if (regime === "old") {
    const claimed =
      OLD_STANDARD_DEDUCTION +
      Math.min(Number(deductions.c80) || 0, CAP_80C) +
      Math.min(Number(deductions.d80) || 0, CAP_80D) +
      Math.min(Number(deductions.nps) || 0, CAP_NPS_EXTRA) +
      (Number(deductions.other) || 0);
    taxable = Math.max(0, income - claimed);
    tax = slabTax(taxable, OLD_SLABS);
    if (taxable <= 500000) tax = 0; // section 87A rebate
  } else {
    taxable = Math.max(0, income - NEW_STANDARD_DEDUCTION);
    tax = slabTax(taxable, NEW_SLABS);
    if (taxable <= 1200000) tax = 0; // section 87A rebate
    else tax = Math.min(tax, taxable - 1200000); // marginal relief just above the limit
  }

  const total = Math.round(tax * (1 + CESS));
  return {
    taxable,
    total,
    monthly: Math.round(total / 12),
    effectiveRate: income ? (total / income) * 100 : 0,
  };
}

// Yearly income estimate: fixed monthly income for 12 months plus one-off income this financial year.
export function annualIncomeEstimate(salary, incomeEntries) {
  const start = fyStartISO();
  const oneOff = incomeEntries
    .filter((e) => e.date >= start)
    .reduce((sum, e) => sum + Number(e.amount), 0);
  return Number(salary || 0) * 12 + oneOff;
}
