import React, { useState, useEffect } from "react";
import "./student.css";
import "./pro.css";
import Dashboard from "../pages/Dashboard";
import AllExpenses from "../pages/AllExpenses";
import Subscriptions from "../pages/Subscriptions";
import Analytics from "../pages/Analytics";
import Settings from "../pages/Settings";
import Overview from "../pages/pro/Overview";
import Income from "../pages/pro/Income";
import Receivables from "../pages/pro/Receivables";
import Tax from "../pages/pro/Tax";
import Goals from "../pages/pro/Goals";
import {
  loadExpenses, saveExpenses, loadAllowance,
  loadList, saveList, loadObject,
} from "../utils/storage";

const TABS = [
  ["overview", "Overview"],
  ["income", "Income"],
  ["dashboard", "Expenses"],
  ["expenses", "All Expenses"],
  ["receivables", "Invoices and Claims"],
  ["subscriptions", "Subscriptions"],
  ["tax", "Tax"],
  ["goals", "Goals"],
  ["analytics", "Analytics"],
  ["settings", "Settings"],
];

const DEFAULT_TAX = { regime: "new", grossOverride: "", c80: "", d80: "", nps: "", other: "" };

// Layout for working and business professionals: same look as the student layout,
// with tools for income, invoices, tax and savings goals.
function ProfessionalLayout({ subscriptions, setSubscriptions }) {
  const [activeTab, setActiveTab] = useState("overview");

  const [expenses, setExpenses] = useState(loadExpenses);
  const [allowance, setAllowance] = useState(loadAllowance);
  const [salary, setSalary] = useState(() => Number(localStorage.getItem("pro_salary")) || 0);
  const [income, setIncome] = useState(() => loadList("pro_income"));
  const [receivables, setReceivables] = useState(() => loadList("pro_receivables"));
  const [goals, setGoals] = useState(() => loadList("pro_goals"));
  const [taxSettings, setTaxSettings] = useState(() => loadObject("pro_tax", DEFAULT_TAX));

  useEffect(() => { saveExpenses(expenses); }, [expenses]);
  useEffect(() => { localStorage.setItem("pro_salary", salary); }, [salary]);
  useEffect(() => { saveList("pro_income", income); }, [income]);
  useEffect(() => { saveList("pro_receivables", receivables); }, [receivables]);
  useEffect(() => { saveList("pro_goals", goals); }, [goals]);
  useEffect(() => { localStorage.setItem("pro_tax", JSON.stringify(taxSettings)); }, [taxSettings]);

  // Settings changes (clear data, new budget) reach every tab.
  useEffect(() => {
    const update = () => {
      setExpenses(loadExpenses());
      setAllowance(loadAllowance());
    };
    window.addEventListener("storageUpdate", update);
    return () => window.removeEventListener("storageUpdate", update);
  }, []);

  return (
    <div className="layout">
      <div className="sidebar">
        <h2>Professional</h2>
        <ul>
          {TABS.map(([key, label]) => (
            <li key={key} className={activeTab === key ? "active" : ""} onClick={() => setActiveTab(key)}>
              {label}
            </li>
          ))}
        </ul>
      </div>

      <div className="main-content">
        {activeTab === "overview" && (
          <Overview
            salary={salary} income={income} expenses={expenses}
            receivables={receivables} goals={goals} taxSettings={taxSettings}
          />
        )}
        {activeTab === "income" && (
          <Income salary={salary} setSalary={setSalary} income={income} setIncome={setIncome} />
        )}
        {activeTab === "dashboard" && (
          <Dashboard
            role="professional" expenses={expenses} setExpenses={setExpenses}
            subscriptions={subscriptions} setSubscriptions={setSubscriptions}
          />
        )}
        {activeTab === "expenses" && <AllExpenses expenses={expenses} setExpenses={setExpenses} />}
        {activeTab === "receivables" && (
          <Receivables receivables={receivables} setReceivables={setReceivables} setIncome={setIncome} />
        )}
        {activeTab === "subscriptions" && <Subscriptions subscriptions={subscriptions} />}
        {activeTab === "tax" && (
          <Tax salary={salary} income={income} taxSettings={taxSettings} setTaxSettings={setTaxSettings} />
        )}
        {activeTab === "goals" && <Goals goals={goals} setGoals={setGoals} expenses={expenses} />}
        {activeTab === "analytics" && <Analytics role="professional" expenses={expenses} allowance={allowance} />}
        {activeTab === "settings" && <Settings role="professional" />}
      </div>
    </div>
  );
}

export default ProfessionalLayout;
