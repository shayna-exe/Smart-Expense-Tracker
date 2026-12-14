import React, { useState } from "react";
import { money, todayISO } from "../../utils/storage";

const TYPES = ["Invoice to client", "Reimbursement claim"];

// Money other people owe you: client invoices and expense claims to an employer.
function Receivables({ receivables, setReceivables, setIncome }) {
  const [type, setType] = useState(TYPES[0]);
  const [party, setParty] = useState("");
  const [amount, setAmount] = useState("");
  const [due, setDue] = useState("");
  const [filter, setFilter] = useState("open");

  const add = () => {
    if (!party.trim() || !(Number(amount) > 0)) return;
    setReceivables((prev) => [
      ...prev,
      { id: Date.now(), type, party: party.trim(), amount: Number(amount), due, status: "pending" },
    ]);
    setParty("");
    setAmount("");
    setDue("");
  };

  // An invoice that is paid becomes income. A reimbursement only gives back money you already spent.
  const markPaid = (r) => {
    setReceivables((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: "paid", paidOn: todayISO() } : x)));
    if (r.type === TYPES[0]) {
      setIncome((prev) => [
        ...prev,
        { id: Date.now(), amount: r.amount, source: "Client payment", note: `Invoice paid: ${r.party}`, date: todayISO() },
      ]);
    }
  };

  const isLate = (r) => r.status === "pending" && r.due && r.due < todayISO();
  const pending = receivables.filter((r) => r.status === "pending");
  const sum = (list) => list.reduce((s, r) => s + Number(r.amount), 0);

  const shown = receivables
    .filter((r) => (filter === "open" ? r.status === "pending" : filter === "paid" ? r.status === "paid" : true))
    .sort((a, b) => (a.due || "9999").localeCompare(b.due || "9999"));

  return (
    <div>
      <h2 style={{ marginBottom: "20px" }}>Invoices and Claims</h2>

      <div className="cards">
        <div className="card"><h4>Waiting to be paid</h4><h2>{money(sum(pending))}</h2></div>
        <div className="card"><h4>Overdue</h4><h2 style={{ color: "red" }}>{money(sum(pending.filter(isLate)))}</h2></div>
        <div className="card"><h4>Received</h4><h2 style={{ color: "green" }}>{money(sum(receivables.filter((r) => r.status === "paid")))}</h2></div>
      </div>

      <h4 style={{ margin: "25px 0 10px" }}>Add an invoice or claim</h4>
      <div className="add-expense-box">
        <select value={type} onChange={(e) => setType(e.target.value)}>
          {TYPES.map((t) => <option key={t}>{t}</option>)}
        </select>
        <input
          type="text" placeholder={type === TYPES[0] ? "Client name" : "Employer or project"}
          value={party} onChange={(e) => setParty(e.target.value)}
        />
        <input
          type="number" placeholder="Amount" value={amount}
          onChange={(e) => setAmount(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") add(); }}
        />
        <input type="date" aria-label="Due date" value={due} onChange={(e) => setDue(e.target.value)} />
        <button className="glass-btn" onClick={add}>Add</button>
      </div>
      <p className="pro-note">When you mark an invoice as paid it is added to Income. A paid reimbursement is not income, because it only repays money you spent.</p>

      <div className="recent-container" style={{ marginTop: "20px" }}>
        <div className="recent-top">
          <h3>Your list</h3>
          <div className="recent-actions">
            {[["open", "Open"], ["paid", "Paid"], ["all", "All"]].map(([key, label]) => (
              <button key={key} className="glass-btn" style={{ fontWeight: filter === key ? "bold" : "normal" }} onClick={() => setFilter(key)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <table className="modern-table">
          <thead>
            <tr><th>Type</th><th>From</th><th>Amount</th><th>Due</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {shown.length === 0 ? (
              <tr><td colSpan="6" className="no-data">Nothing here yet</td></tr>
            ) : (
              shown.map((r) => (
                <tr key={r.id}>
                  <td>{r.type}</td>
                  <td>{r.party}</td>
                  <td>{money(r.amount)}</td>
                  <td>{r.due || "No date"}</td>
                  <td>
                    {r.status === "paid"
                      ? <span className="pro-badge ok">Paid</span>
                      : isLate(r) ? <span className="pro-badge late">Overdue</span> : <span className="pro-badge wait">Pending</span>}
                  </td>
                  <td>
                    {r.status === "pending" && <button className="glass-btn" onClick={() => markPaid(r)}>Mark paid</button>}
                    <button
                      className="delete-btn-modern" aria-label="Delete"
                      onClick={() => { if (window.confirm("Delete this entry?")) setReceivables(receivables.filter((x) => x.id !== r.id)); }}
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

export default Receivables;
