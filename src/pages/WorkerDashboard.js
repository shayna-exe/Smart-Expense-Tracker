import React, { useState, useEffect } from "react";
import ProfessionalLayout from "../layout/ProfessionalLayout";
import { loadSubscriptions, saveSubscriptions } from "../utils/storage";

// The professional dashboard: income, invoices, tax and goals on top of the usual expense tools.
function WorkerDashboard() {
  const [userName, setUserName] = useState("");
  const [subscriptions, setSubscriptions] = useState(loadSubscriptions);

  useEffect(() => {
    saveSubscriptions(subscriptions);
  }, [subscriptions]);

  useEffect(() => {
    const update = () => setUserName(localStorage.getItem("userName") || "");
    update();
    window.addEventListener("storageUpdate", update);
    return () => window.removeEventListener("storageUpdate", update);
  }, []);

  return (
    <div>
      <div className="dashboard-header">Hello, {userName} !</div>
      <ProfessionalLayout subscriptions={subscriptions} setSubscriptions={setSubscriptions} />
    </div>
  );
}

export default WorkerDashboard;
