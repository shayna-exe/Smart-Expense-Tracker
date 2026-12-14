import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";

import Welcome from "./pages/Welcome_temp";
import StudentDashboard from "./pages/StudentDashboard";
import WorkerDashboard from "./pages/WorkerDashboard";

function App() {
  // Apply the saved theme on every page load, not only after opening Settings.
  useEffect(() => {
    if (localStorage.getItem("darkMode") === "true") {
      document.body.classList.add("dark");
    }
  }, []);

  return (
    <Router>
      <Routes>
        {/* Welcome Page */}
        <Route path="/" element={<Welcome />} />

        {/* Student and Professional dashboards */}
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/worker" element={<WorkerDashboard />} />

        {/* Older links go to the dashboards instead of a broken page */}
        <Route path="/dashboard" element={<Navigate to="/student" replace />} />
        <Route path="/subscriptions" element={<Navigate to="/student" replace />} />
        <Route path="/analytics" element={<Navigate to="/student" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <ToastContainer position="bottom-right" autoClose={3000} />
    </Router>
  );
}

export default App;
