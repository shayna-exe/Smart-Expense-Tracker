import { estimateTax, annualIncomeEstimate } from "./tax";
import { fyStartISO } from "./storage";

test("new regime: no tax up to 12.75 lakh (rebate plus standard deduction)", () => {
  expect(estimateTax({ gross: 1275000, regime: "new" }).total).toBe(0);
});

test("new regime: 15 lakh pays slab tax plus 4% cess", () => {
  // taxable 14,25,000 -> 20,000 + 40,000 + 33,750 = 93,750 -> x1.04 = 97,500
  expect(estimateTax({ gross: 1500000, regime: "new" }).total).toBe(97500);
});

test("new regime: marginal relief just above the rebate limit", () => {
  // taxable 12,10,000: slab tax would be 62,500 but only 10,000 above the limit is taxed
  expect(estimateTax({ gross: 1285000, regime: "new" }).total).toBe(10400);
});

test("old regime: 10 lakh with no deductions beyond standard", () => {
  // taxable 9,50,000 -> 12,500 + 90,000 = 1,02,500 -> x1.04 = 1,06,600
  expect(estimateTax({ gross: 1000000, regime: "old" }).total).toBe(106600);
});

test("old regime deductions are capped and lower the tax", () => {
  const withCaps = estimateTax({ gross: 1000000, regime: "old", deductions: { c80: 500000, nps: 90000 } });
  const atCaps = estimateTax({ gross: 1000000, regime: "old", deductions: { c80: 150000, nps: 50000 } });
  expect(withCaps.total).toBe(atCaps.total);
  expect(atCaps.total).toBeLessThan(106600);
});

test("negative or empty income gives zero tax", () => {
  expect(estimateTax({ gross: -5, regime: "new" }).total).toBe(0);
  expect(estimateTax({ gross: "", regime: "old" }).total).toBe(0);
});

test("yearly income estimate is 12 months of salary plus this financial year's one-off income", () => {
  const entries = [
    { amount: 5000, date: fyStartISO() },
    { amount: 9999, date: "2000-01-01" },
  ];
  expect(annualIncomeEstimate(10000, entries)).toBe(125000);
});
