import React, { useMemo } from "react";
import { money } from "../../utils/storage";
import { estimateTax, annualIncomeEstimate, CAP_80C, CAP_80D, CAP_NPS_EXTRA } from "../../utils/tax";

function Field({ label, hint, value, onChange }) {
  return (
    <label style={{ display: "block", marginBottom: "12px" }}>
      <span style={{ display: "block", fontSize: "13px", marginBottom: "4px" }}>{label}</span>
      <input type="number" min="0" value={value} onChange={(e) => onChange(e.target.value)} />
      {hint && <span className="pro-note" style={{ display: "block" }}>{hint}</span>}
    </label>
  );
}

function Tax({ salary, income, taxSettings, setTaxSettings }) {
  const estimated = annualIncomeEstimate(salary, income);
  const gross = taxSettings.grossOverride || estimated;
  const set = (key) => (value) => setTaxSettings((prev) => ({ ...prev, [key]: value === "" ? "" : Number(value) }));

  const result = useMemo(() => ({
    new: estimateTax({ gross, regime: "new" }),
    old: estimateTax({ gross, regime: "old", deductions: taxSettings }),
  }), [gross, taxSettings]);

  const better = result.new.total <= result.old.total ? "new" : "old";
  const saving = Math.abs(result.new.total - result.old.total);

  const Result = ({ regime, title }) => (
    <div className="card" style={{ outline: better === regime ? "2px solid #ff4da6" : "none" }}>
      <h4>{title}{better === regime && gross > 0 ? " (lower tax)" : ""}</h4>
      <h2>{money(result[regime].total)}</h2>
      <p className="pro-note">
        Taxable income {money(result[regime].taxable)}<br />
        About {money(result[regime].monthly)} a month, {result[regime].effectiveRate.toFixed(1)}% of income
      </p>
    </div>
  );

  return (
    <div>
      <h2 style={{ marginBottom: "20px" }}>Tax estimate</h2>

      <div className="settings-section">
        <h3>Your yearly income</h3>
        <p className="pro-note">
          Worked out from your fixed monthly income times 12, plus extra income added this financial year:{" "}
          <b>{money(estimated)}</b>. Type a number below to use a different figure.
        </p>
        <Field
          label="Yearly income to use (leave empty to use the figure above)"
          value={taxSettings.grossOverride}
          onChange={set("grossOverride")}
        />
        <p className="pro-note">Using {money(gross)} for the estimate.</p>
      </div>

      <div className="cards" style={{ margin: "20px 0" }}>
        <Result regime="new" title="New regime" />
        <Result regime="old" title="Old regime" />
        <div className="card">
          <h4>Better choice</h4>
          <h2>{gross > 0 ? (better === "new" ? "New regime" : "Old regime") : "Add income first"}</h2>
          {gross > 0 && <p className="pro-note">{saving ? `Saves about ${money(saving)} a year` : "Same tax either way"}</p>}
        </div>
      </div>

      <div className="settings-section">
        <h3>Deductions (old regime only)</h3>
        <Field label="Section 80C: PF, ELSS, insurance, tuition" hint={`Counted up to ${money(CAP_80C)}`} value={taxSettings.c80} onChange={set("c80")} />
        <Field label="Section 80D: health insurance" hint={`Counted up to ${money(CAP_80D)}`} value={taxSettings.d80} onChange={set("d80")} />
        <Field label="NPS extra, section 80CCD(1B)" hint={`Counted up to ${money(CAP_NPS_EXTRA)}`} value={taxSettings.nps} onChange={set("nps")} />
        <Field label="Other deductions: HRA, home loan interest, others" hint="Counted in full, so enter only what you can claim" value={taxSettings.other} onChange={set("other")} />
      </div>

      <p className="pro-note" style={{ marginTop: "15px" }}>
        This is an estimate for planning, not tax advice. It uses the individual slabs for people under 60, adds 4% cess,
        and leaves out surcharge (income above ₹50 lakh), capital gains and business income rules. Business owners may be
        taxed differently. Check current rules on incometax.gov.in or with an accountant.
      </p>
    </div>
  );
}

export default Tax;
