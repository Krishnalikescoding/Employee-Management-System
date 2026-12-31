import React, { useCallback, useEffect, useState } from "react";
import { getServiceRequests } from "../../api/api.js";
import Header from "../shared/Header.jsx";
import CreateTaskForm from "./CreateTaskForm.jsx";
import AdminDashBoardTaskList from "./AdminDashBoardTaskList.jsx";
import EmployeesSection from "./EmployeesSection.jsx";
import RequestsSection from "./RequestsSection.jsx";
import "../../css/Employees.css";

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState("tasks");
  const [taskListKey, setTaskListKey] = useState(0);
  const [employeesVersion, setEmployeesVersion] = useState(0);

  const [requests, setRequests] = useState(null);
  const [requestsError, setRequestsError] = useState("");
  const [requestNotice, setRequestNotice] = useState("");
  const [forwarding, setForwarding] = useState(null);

  const newRequestCount = (requests || []).filter((item) => item.status === "new").length;

  const loadRequests = useCallback(async () => {
    try {
      const data = await getServiceRequests();
      setRequests(data.requests);
      setRequestsError("");
    } catch (err) {
      setRequestsError(err.message || "Please try again");
    }
  }, []);

  // Reloads when switching tabs, then every minute so new requests show up by themselves.
  useEffect(() => {
    const firstLoad = setTimeout(loadRequests, 0);
    const interval = setInterval(loadRequests, 60000);
    return () => {
      clearTimeout(firstLoad);
      clearInterval(interval);
    };
  }, [loadRequests, activeTab]);

  const handleForward = (request) => {
    setRequestNotice("");
    setForwarding(request);
    setActiveTab("tasks");
    window.scrollTo(0, 0);
  };

  const handleCancelForward = () => {
    setForwarding(null);
    setActiveTab("requests");
  };

  const handleTaskCreated = (task) => {
    setTaskListKey((prev) => prev + 1);
    if (!forwarding) return;

    setRequestNotice(
      `${forwarding.reference} was forwarded to ${task.employeeName} as ${task.taskCode}.`
    );
    setForwarding(null);
    setActiveTab("requests");
    window.scrollTo(0, 0);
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
          aria-selected={activeTab === "requests"}
          className={`admin-tab ${activeTab === "requests" ? "admin-tab--active" : ""}`}
          onClick={() => setActiveTab("requests")}
        >
          Requests
          {newRequestCount > 0 && (
            <span className="admin-tab__count" aria-label={`${newRequestCount} new`}>
              {newRequestCount}
            </span>
          )}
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
      {activeTab === "tasks" && (
        <>
          <CreateTaskForm
            key={forwarding?.id || "new"}
            request={forwarding}
            onCancelRequest={handleCancelForward}
            onTaskCreated={handleTaskCreated}
            employeesVersion={employeesVersion}
          />
          <AdminDashBoardTaskList key={taskListKey} />
        </>
      )}
      {activeTab === "requests" && (
        <RequestsSection
          requests={requests}
          error={requestsError}
          notice={requestNotice}
          onDismissNotice={() => setRequestNotice("")}
          onForward={handleForward}
          onChanged={loadRequests}
        />
      )}
      {activeTab === "employees" && (
        <EmployeesSection onEmployeesChanged={handleEmployeesChanged} />
      )}
    </div>
  );
};

export default AdminDashboard;
