import React, { useState } from "react";
import { money, todayISO } from "../../utils/storage";

const TYPES = ["Emergency fund", "Savings", "Investment", "Other"];

function monthsBetween(fromISO, toISO) {
  const a = new Date(fromISO);
  const b = new Date(toISO);
  return (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
}

function Goals({ goals, setGoals, expenses }) {
  const [name, setName] = useState("");
  const [type, setType] = useState(TYPES[0]);
  const [target, setTarget] = useState("");
  const [saved, setSaved] = useState("");
  const [deadline, setDeadline] = useState("");
  const [topUp, setTopUp] = useState({});

  // Suggested emergency fund: six months of what you usually spend.
  const spendByMonth = {};
  expenses.forEach((e) => {
    const key = new Date(e.date).toISOString().slice(0, 7);
    spendByMonth[key] = (spendByMonth[key] || 0) + Number(e.amount);
  });
  const months = Object.values(spendByMonth);
  const averageSpend = months.length ? months.reduce((s, v) => s + v, 0) / months.length : 0;

  const add = () => {
    if (!name.trim() || !(Number(target) > 0)) return;
    setGoals((prev) => [
      ...prev,
      { id: Date.now(), name: name.trim(), type, target: Number(target), saved: Number(saved) || 0, deadline },
    ]);
    setName(""); setTarget(""); setSaved(""); setDeadline("");
  };

  const addMoney = (id) => {
    const value = Number(topUp[id]);
    if (!(value > 0)) return;
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, saved: g.saved + value } : g)));
    setTopUp((prev) => ({ ...prev, [id]: "" }));
  };

  return (
    <div>
      <h2 style={{ marginBottom: "20px" }}>Savings and investment goals</h2>

      {averageSpend > 0 && (
        <p className="pro-note" style={{ marginBottom: "15px" }}>
          You spend about {money(averageSpend)} a month, so a six month emergency fund would be about{" "}
          <b>{money(averageSpend * 6)}</b>.
        </p>
      )}

      <div className="add-expense-box">
        <input type="text" placeholder="Goal name" value={name} onChange={(e) => setName(e.target.value)} />
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <input type="number" placeholder="Target amount" value={target} onChange={(e) => setTarget(e.target.value)} />
        <input type="number" placeholder="Saved so far" value={saved} onChange={(e) => setSaved(e.target.value)} />
        <input type="date" aria-label="Target date" min={todayISO()} value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        <button className="glass-btn" onClick={add}>Add goal</button>
      </div>

      <div style={{ marginTop: "20px" }}>
        {goals.length === 0 && <p className="no-data">No goals yet</p>}
        {goals.map((g) => {
          const percent = Math.min(100, (g.saved / g.target) * 100);
          const left = Math.max(0, g.target - g.saved);
          const monthsLeft = g.deadline ? Math.max(1, monthsBetween(todayISO(), g.deadline)) : 0;
          return (
            <div key={g.id} className="analytics-progress" style={{ marginBottom: "15px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: "10px" }}>
                <h4>{g.name} <span className="pro-note">({g.type})</span></h4>
                <button
                  className="delete-btn-modern" aria-label="Delete goal"
                  onClick={() => { if (window.confirm("Delete this goal?")) setGoals(goals.filter((x) => x.id !== g.id)); }}
                >✕</button>
              </div>
              <div className="progress-bar"><div className="progress-fill" style={{ width: `${percent}%` }}></div></div>
              <p>
                {money(g.saved)} of {money(g.target)} ({percent.toFixed(0)}%)
                {left === 0 && ", goal reached"}
                {left > 0 && g.deadline && `, save about ${money(left / monthsLeft)} a month to reach it by ${g.deadline}`}
              </p>
              {left > 0 && (
                <div style={{ marginTop: "8px" }}>
                  <input
                    type="number" placeholder="Add money" value={topUp[g.id] || ""}
                    onChange={(e) => setTopUp((prev) => ({ ...prev, [g.id]: e.target.value }))}
                    onKeyDown={(e) => { if (e.key === "Enter") addMoney(g.id); }}
                  />
                  <button className="glass-btn" onClick={() => addMoney(g.id)}>Add</button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default Goals;
