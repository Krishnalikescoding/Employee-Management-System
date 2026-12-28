import React, { useState } from "react";
import Header from "../other/Header";
import CreateTaskForm from "../other/CreateTaskForm";
import AdminDashBoardTaskList from "../other/AdminDashBoardTaskList";
import EmployeesSection from "./EmployeesSection.jsx";
import "../../css/Employees.css";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("tasks");
  const [taskListKey, setTaskListKey] = useState(0);
  const [employeesVersion, setEmployeesVersion] = useState(0);

  const handleTaskCreated = () => {
    setTaskListKey((prev) => prev + 1);
  };

  const handleEmployeesChanged = () => {
    setTaskListKey((prev) => prev + 1);
    setEmployeesVersion((prev) => prev + 1);
  };

  return (
    <div className="dashboard-page">
      <Header />
      <div className="admin-tabs" role="tablist" aria-label="Admin sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "tasks"}
          className={`admin-tab ${activeTab === "tasks" ? "admin-tab--active" : ""}`}
          onClick={() => setActiveTab("tasks")}
        >
          Tasks
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "employees"}
          className={`admin-tab ${activeTab === "employees" ? "admin-tab--active" : ""}`}
          onClick={() => setActiveTab("employees")}
        >
          Employees
        </button>
      </div>
      {activeTab === "tasks" ? (
        <>
          <CreateTaskForm
            onTaskCreated={handleTaskCreated}
            employeesVersion={employeesVersion}
          />
          <AdminDashBoardTaskList key={taskListKey} />
        </>
      ) : (
        <EmployeesSection onEmployeesChanged={handleEmployeesChanged} />
      )}
    </div>
  );
};

export default AdminDashboard;
