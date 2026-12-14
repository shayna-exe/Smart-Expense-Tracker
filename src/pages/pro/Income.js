import React, { useState } from "react";
import { money, todayISO, fyStartISO } from "../../utils/storage";

const SOURCES = ["Freelance", "Client payment", "Bonus", "Interest and dividends", "Other"];

function Income({ salary, setSalary, income, setIncome }) {
  const [salaryInput, setSalaryInput] = useState("");
  const [amount, setAmount] = useState("");
  const [source, setSource] = useState(SOURCES[0]);
  const [note, setNote] = useState("");
  const [date, setDate] = useState(todayISO());

  const month = todayISO().slice(0, 7);
  const thisMonth = income.filter((e) => e.date.slice(0, 7) === month).reduce((s, e) => s + Number(e.amount), 0);
  const thisYear = income.filter((e) => e.date >= fyStartISO()).reduce((s, e) => s + Number(e.amount), 0);

  const saveSalary = () => {
    if (salaryInput === "" || Number(salaryInput) < 0) return;
    setSalary(Number(salaryInput));
    setSalaryInput("");
  };

  const addIncome = () => {
    if (!(Number(amount) > 0) || !date) return;
    setIncome((prev) => [...prev, { id: Date.now(), amount: Number(amount), source, note: note.trim(), date }]);
    setAmount("");
    setNote("");
  };

  const sorted = [...income].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div>
      <h2 style={{ marginBottom: "20px" }}>Income</h2>

      <div className="allowance-box">
        <input
          type="number"
          placeholder={`Monthly salary or fixed income (now ${money(salary)})`}
          value={salaryInput}
          onChange={(e) => setSalaryInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") saveSalary(); }}
          style={{ width: "340px" }}
        />
        <button className="glass-btn" onClick={saveSalary}>Set</button>
      </div>

      <div className="cards">
        <div className="card"><h4>Fixed income per month</h4><h2>{money(salary)}</h2></div>
        <div className="card"><h4>Extra income this month</h4><h2>{money(thisMonth)}</h2></div>
        <div className="card"><h4>Extra income this financial year</h4><h2>{money(thisYear)}</h2></div>
      </div>

      <h4 style={{ margin: "25px 0 10px" }}>Add extra income (freelance, bonus, client payment)</h4>
      <div className="add-expense-box">
        <input
          type="number" placeholder="Amount" value={amount}
          onChange={(e) => setAmount(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") addIncome(); }}
        />
        <select value={source} onChange={(e) => setSource(e.target.value)}>
          {SOURCES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <input type="text" placeholder="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} />
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <button className="glass-btn" onClick={addIncome}>Add</button>
      </div>

      <div className="recent-container" style={{ marginTop: "20px" }}>
        <table className="modern-table">
          <thead>
            <tr><th>Date</th><th>Source</th><th>Note</th><th>Amount</th><th></th></tr>
          </thead>
          <tbody>
            {sorted.length === 0 ? (
              <tr><td colSpan="5" className="no-data">No extra income added yet</td></tr>
            ) : (
              sorted.map((e) => (
                <tr key={e.id}>
                  <td>{e.date}</td>
                  <td>{e.source}</td>
                  <td>{e.note}</td>
                  <td>{money(e.amount)}</td>
                  <td>
                    <button
                      className="delete-btn-modern"
                      aria-label="Delete income entry"
                      onClick={() => { if (window.confirm("Delete this income entry?")) setIncome(income.filter((x) => x.id !== e.id)); }}
                    >✕</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Income;
