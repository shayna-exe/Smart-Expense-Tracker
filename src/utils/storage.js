// Shared helpers so every page reads and writes saved data the same way.

export const ROLES = {
  student: {
    title: "Student",
    budgetLabel: "Allowance",
    categories: [
      "Food", "Shopping", "Transport", "Subscriptions",
      "Entertainment", "Academics", "Essentials",
    ],
  },
  professional: {
    title: "Professional",
    budgetLabel: "Budget",
    categories: [
      "Food", "Rent", "Bills", "Transport", "Shopping", "Entertainment",
      "Subscriptions", "Health", "Travel", "Investments", "Essentials",
    ],
  },
};

export const getRole = (role) => ROLES[role] || ROLES.student;

const readJSON = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch (e) {
    return null;
  }
};

// Dates are saved as text, so turn them back into Date objects when loading.
export const loadExpenses = () => {
  const raw = readJSON("expenses");
  if (!Array.isArray(raw)) return [];
  return raw.map((e) => ({ ...e, mode: e.mode ?? "", date: new Date(e.date) }));
};

export const saveExpenses = (list) =>
  localStorage.setItem("expenses", JSON.stringify(list));

export const loadSubscriptions = () => {
  const raw = readJSON("subscriptions");
  return Array.isArray(raw) ? raw : [];
};

export const saveSubscriptions = (list) =>
  localStorage.setItem("subscriptions", JSON.stringify(list));

export const loadAllowance = () => Number(localStorage.getItem("allowance")) || 0;

// ---- Extra helpers for the professional tools ----

export const loadList = (key) => {
  const raw = readJSON(key);
  return Array.isArray(raw) ? raw : [];
};

export const saveList = (key, list) => localStorage.setItem(key, JSON.stringify(list));

export const loadObject = (key, fallback) => {
  const raw = readJSON(key);
  return raw && typeof raw === "object" && !Array.isArray(raw) ? { ...fallback, ...raw } : fallback;
};

export const money = (n) =>
  "₹ " + Number(n || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 });

// Local date as YYYY-MM-DD, so plain text comparison orders dates correctly.
export const todayISO = () => new Date().toLocaleDateString("en-CA");

// Indian financial year starts on 1 April.
export const fyStartISO = () => {
  const now = new Date();
  const year = now.getMonth() >= 3 ? now.getFullYear() : now.getFullYear() - 1;
  return `${year}-04-01`;
};
