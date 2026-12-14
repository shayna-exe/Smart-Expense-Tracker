import {
  ROLES,
  getRole,
  loadExpenses,
  saveExpenses,
  loadSubscriptions,
  saveSubscriptions,
  loadAllowance,
} from "./storage";

beforeEach(() => localStorage.clear());

test("saved expenses come back with real Date objects, so sorting by date works", () => {
  const older = { id: 1, amount: 10, category: "Food", date: new Date("2026-01-01"), mode: "" };
  const newer = { id: 2, amount: 20, category: "Rent", date: new Date("2026-02-01"), mode: "" };
  saveExpenses([older, newer]);

  const loaded = loadExpenses();
  expect(loaded[0].date).toBeInstanceOf(Date);
  expect(loaded.sort((a, b) => b.date - a.date)[0].id).toBe(2);
});

test("old expenses without a mode get an empty one", () => {
  localStorage.setItem("expenses", JSON.stringify([{ id: 1, amount: 5, category: "Food", date: "2026-01-01" }]));
  expect(loadExpenses()[0].mode).toBe("");
});

test("missing or broken saved data gives empty lists, not a crash", () => {
  expect(loadExpenses()).toEqual([]);
  expect(loadSubscriptions()).toEqual([]);
  localStorage.setItem("expenses", "not json");
  localStorage.setItem("subscriptions", "{}");
  expect(loadExpenses()).toEqual([]);
  expect(loadSubscriptions()).toEqual([]);
});

test("subscriptions survive a reload", () => {
  saveSubscriptions([{ id: 1, name: "Netflix", amount: 50 }]);
  expect(loadSubscriptions()).toEqual([{ id: 1, name: "Netflix", amount: 50 }]);
});

test("allowance defaults to 0", () => {
  expect(loadAllowance()).toBe(0);
  localStorage.setItem("allowance", "1500");
  expect(loadAllowance()).toBe(1500);
});

test("each role has its own categories and unknown roles fall back to student", () => {
  expect(getRole("professional").categories).toContain("Rent");
  expect(getRole("professional").categories).not.toContain("Academics");
  expect(getRole("student").categories).toContain("Academics");
  expect(getRole("nobody")).toBe(ROLES.student);
});
