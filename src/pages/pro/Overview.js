import React, { useMemo } from "react";
import { money, todayISO } from "../../utils/storage";
import { estimateTax, annualIncomeEstimate } from "../../utils/tax";

function Overview({ salary, income, expenses, receivables, goals, taxSettings }) {
  const month = todayISO().slice(0, 7);

  const stats = useMemo(() => {
    const oneOff = income
      .filter((e) => e.date.slice(0, 7) === month)
      .reduce((sum, e) => sum + Number(e.amount), 0);
    const monthIncome = Number(salary || 0) + oneOff;

    const now = new Date();
    const monthSpent = expenses
      .filter((e) => {
        const d = new Date(e.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((sum, e) => sum + Number(e.amount), 0);

    const net = monthIncome - monthSpent;
    const savingsRate = monthIncome ? (net / monthIncome) * 100 : 0;

    const pending = receivables.filter((r) => r.status === "pending");
    const overdue = pending.filter((r) => r.due && r.due < todayISO());
    const pendingTotal = pending.reduce((sum, r) => sum + Number(r.amount), 0);

    const annual = taxSettings.grossOverride || annualIncomeEstimate(salary, income);
    const tax = estimateTax({ gross: annual, regime: taxSettings.regime, deductions: taxSettings });

    // How many months of spending the emergency fund would cover.
    const emergency = goals
      .filter((g) => g.type === "Emergency fund")
      .reduce((sum, g) => sum + Number(g.saved), 0);
    const runway = monthSpent ? emergency / monthSpent : 0;

    return { monthIncome, monthSpent, net, savingsRate, pending, overdue, pendingTotal, tax, emergency, runway };
  }, [salary, income, expenses, receivables, goals, taxSettings, month]);

  const dueSoon = stats.pending
    .filter((r) => r.due)
    .sort((a, b) => a.due.localeCompare(b.due))
    .slice(0, 5);

  return (
    <div>
      <h2 style={{ marginBottom: "20px" }}>Overview</h2>

      <div className="cards">
        <div className="card">
          <h4>Income this month</h4>
          <h2>{money(stats.monthIncome)}</h2>
        </div>
        <div className="card">
          <h4>Spent this month</h4>
          <h2>{money(stats.monthSpent)}</h2>
        </div>
        <div className="card">
          <h4>Saved this month</h4>
          <h2 style={{ color: stats.net < 0 ? "red" : "green" }}>{money(stats.net)}</h2>
          <p className="pro-note">Savings rate {stats.savingsRate.toFixed(0)}%</p>
        </div>
      </div>

      <div className="cards" style={{ marginTop: "20px" }}>
        <div className="card">
          <h4>Waiting to be paid</h4>
          <h2>{money(stats.pendingTotal)}</h2>
          <p className="pro-note">
            {stats.pending.length} open, {stats.overdue.length} overdue
          </p>
        </div>
        <div className="card">
          <h4>Tax to set aside</h4>
          <h2>{money(stats.tax.monthly)} / month</h2>
          <p className="pro-note">
            About {money(stats.tax.total)} a year ({taxSettings.regime === "old" ? "old" : "new"} regime)
          </p>
        </div>
        <div className="card">
          <h4>Emergency fund</h4>
          <h2>{money(stats.emergency)}</h2>
          <p className="pro-note">
            {stats.emergency
              ? `Covers ${stats.runway.toFixed(1)} months of this month's spending`
              : "Add an Emergency fund goal to track it"}
          </p>
        </div>
      </div>

      <div className="recent-container" style={{ marginTop: "20px" }}>
        <h3>Next payments due to you</h3>
        <table className="modern-table">
          <thead>
            <tr><th>From</th><th>Amount</th><th>Due</th><th>Status</th></tr>
          </thead>
          <tbody>
            {dueSoon.length === 0 ? (
              <tr><td colSpan="4" className="no-data">Nothing waiting. Add invoices or claims in Invoices and Claims.</td></tr>
            ) : (
              dueSoon.map((r) => (
                <tr key={r.id}>
                  <td>{r.party}</td>
                  <td>{money(r.amount)}</td>
                  <td>{r.due}</td>
                  <td>{r.due < todayISO() ? <span className="pro-badge late">Overdue</span> : <span className="pro-badge wait">Pending</span>}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Overview;
