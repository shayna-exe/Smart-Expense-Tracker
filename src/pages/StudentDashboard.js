import React, { useState, useEffect } from "react";
import StudentLayout from "../layout/StudentLayout";
import { loadSubscriptions, saveSubscriptions } from "../utils/storage";

// Used by both the Student and the Professional dashboards.
function StudentDashboard({ role = "student" }) {
  const [userName, setUserName] = useState("");
  const [subscriptions, setSubscriptions] = useState(loadSubscriptions);

  useEffect(() => {
    saveSubscriptions(subscriptions);
  }, [subscriptions]);

  useEffect(() => {
    const update = () => {
      setUserName(localStorage.getItem("userName") || "");
    };

    // run once when page loads
    update();

    // listen for changes from Settings
    window.addEventListener("storageUpdate", update);

    return () => window.removeEventListener("storageUpdate", update);
  }, []);

  return (
    <div>
      <div className="dashboard-header">Hello, {userName} !</div>

      <StudentLayout
        role={role}
        subscriptions={subscriptions}
        setSubscriptions={setSubscriptions}
      />
    </div>
  );
}

export default StudentDashboard;
