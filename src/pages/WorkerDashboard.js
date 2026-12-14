import React from "react";
import StudentDashboard from "./StudentDashboard";

// The professional dashboard uses the same layout with its own categories and wording.
function WorkerDashboard() {
  return <StudentDashboard role="professional" />;
}

export default WorkerDashboard;
