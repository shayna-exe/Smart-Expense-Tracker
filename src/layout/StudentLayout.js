import React, { useState, useEffect } from "react";
import "./student.css";
import Dashboard from "../pages/Dashboard";
import Subscriptions from "../pages/Subscriptions";
import AllExpenses from "../pages/AllExpenses";
import Analytics from "../pages/Analytics";
import Settings from "../pages/Settings";
import { getRole, loadExpenses, saveExpenses, loadAllowance } from "../utils/storage";

function StudentLayout({ role = "student", subscriptions, setSubscriptions }) {
  const roleInfo = getRole(role);

const [activeTab, setActiveTab] = useState("dashboard");
const [expenses, setExpenses] = useState(loadExpenses);
const [allowance, setAllowance] = useState(loadAllowance);

// Keep saved data in step with what is on screen.
useEffect(() => {
  saveExpenses(expenses);
}, [expenses]);

// Settings changes (clear data, new allowance) reach every tab, not only Dashboard.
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
        <h2>{roleInfo.title}</h2>

        <ul>
          <li
            className={activeTab === "dashboard" ? "active" : ""}
            onClick={() => setActiveTab("dashboard")}
          >
            Dashboard
          </li>

<li
  className={activeTab === "expenses" ? "active" : ""}
  onClick={() => setActiveTab("expenses")}
>
  All Expenses
</li>
          <li
            className={activeTab === "subscriptions" ? "active" : ""}
            onClick={() => setActiveTab("subscriptions")}
          >
            Subscriptions
          </li>

<li
  className={activeTab === "analytics" ? "active" : ""}
  onClick={() => setActiveTab("analytics")}
>
  Analytics
</li>      
    <li
  className={activeTab === "settings" ? "active" : ""}
  onClick={() => setActiveTab("settings")}
>
  Settings
</li>
        </ul>
      </div>

      <div className="main-content">

        {activeTab === "dashboard" && (
          <Dashboard
  role={role}
  expenses={expenses}
  setExpenses={setExpenses}
  subscriptions={subscriptions}
  setSubscriptions={setSubscriptions}
/>
        )}
        {activeTab === "expenses" && (
  <AllExpenses
    expenses={expenses}
    setExpenses={setExpenses}
  />
)}

        {activeTab === "subscriptions" && (
          <Subscriptions subscriptions={subscriptions} />
        )}
        {activeTab === "analytics" && (
  <Analytics
    role={role}
    expenses={expenses}
    allowance={allowance}
  />
)}
{activeTab === "settings" && (
  <Settings role={role} />
)}

      </div>

    </div>
  );
}

export default StudentLayout;