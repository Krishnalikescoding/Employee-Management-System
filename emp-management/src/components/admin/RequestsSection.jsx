import React, { useState } from "react";
import { updateServiceRequestStatus } from "../../api/api.js";
import { formatDate } from "../../utils/dates.js";
import EmptyState from "../shared/EmptyState.jsx";
import "../../css/Requests.css";

const STATUS_FILTERS = [
  { value: "all", label: "All" },
  { value: "new", label: "New" },
  { value: "assigned", label: "Assigned" },
  { value: "completed", label: "Completed" },
  { value: "rejected", label: "Rejected" },
];

// Requests reuse the task badge colours.
const STATUS_BADGE = {
  new: "status-todo",
  assigned: "status-in_progress",
  completed: "status-completed",
  rejected: "status-failed",
};

// Requests tab: customer requests that the admin can forward, reject or reopen.
const RequestsSection = ({ requests, error, notice, onDismissNotice, onForward, onChanged }) => {
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState(null);

  const query = search.trim().toLowerCase();
  const visible = (requests || []).filter(
    (request) =>
      (statusFilter === "all" || request.status === statusFilter) &&
      [request.reference, request.customerName, request.phoneNumber, request.service].some((text) =>
        text.toLowerCase().includes(query)
      )
  );

  const changeStatus = async (request, action, reason) => {
    setBusyId(request.id);
    try {
      await updateServiceRequestStatus(request.id, action, reason);
    } catch (err) {
      alert(err.message || "Could not update request");
    } finally {
      setBusyId(null);
      onChanged();
    }
  };

  const handleReject = (request) => {
    const reason = window.prompt(
      `Why are you rejecting ${request.reference} from ${request.customerName}? The customer is not told automatically.`
    );
    // null means the admin pressed Cancel.
    if (reason === null) return;
    if (!reason.trim()) return alert("Please enter a reason");
    changeStatus(request, "reject", reason.trim());
  };

  return (
    <section className="dashboard-content dashboard-section requests-section">
      <div className="dashboard-section__header">
        <div>
          <h2 className="dashboard-section__title">Service requests</h2>
          <p className="dashboard-section__subtitle">
            Sent by customers from the website. Forward one to turn it into a task.
          </p>
        </div>
      </div>

      {notice && (
        <div className="employees-alert employees-alert--success" role="status">
          <span>{notice}</span>
          <button type="button" onClick={onDismissNotice} aria-label="Dismiss message">×</button>
        </div>
      )}

      {error && (
        <div className="employees-alert employees-alert--error" role="alert">
          <span>Could not load requests: {error}</span>
          <button type="button" onClick={onChanged}>Retry</button>
        </div>
      )}

      <div className="employees-toolbar" role="search">
        <input
          type="search"
          aria-label="Search requests"
          placeholder="Search by name, phone, service or number"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <div className="requests-filters" role="group" aria-label="Filter by status">
          {STATUS_FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              className={`admin-tab ${statusFilter === item.value ? "admin-tab--active" : ""}`}
              aria-pressed={statusFilter === item.value}
              onClick={() => setStatusFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {requests === null ? (
        !error && <div className="skeleton skeleton-card" aria-label="Loading requests" />
      ) : visible.length === 0 ? (
        <EmptyState
          icon="📥"
          title={requests.length === 0 ? "No requests yet" : "No matching requests"}
          message={
            requests.length === 0
              ? "Requests sent from your website will appear here."
              : "Try a different search or status."
          }
        />
      ) : (
        <ul className="requests-list">
          {visible.map((request) => (
            <li key={request.id} className="request-card">
              <div className="request-card__head">
                <span className="task-id">{request.reference}</span>
                <span className={`badge ${STATUS_BADGE[request.status]}`}>{request.status}</span>
                <time dateTime={request.createdAt}>{formatDate(request.createdAt)}</time>
              </div>

              <h3>{request.service}</h3>
              <p className="request-card__problem">{request.description}</p>

              <dl>
                <div><dt>Customer</dt><dd>{request.customerName}</dd></div>
                <div><dt>Phone</dt><dd><a href={`tel:${request.phoneNumber}`}>{request.phoneNumber}</a></dd></div>
                {request.email && (
                  <div><dt>Email</dt><dd><a href={`mailto:${request.email}`}>{request.email}</a></dd></div>
                )}
                <div><dt>Address</dt><dd>{request.address}</dd></div>
                {request.preferredDate && (
                  <div><dt>Preferred date</dt><dd>{formatDate(request.preferredDate)}</dd></div>
                )}
              </dl>

              {request.taskCode && (
                <p className="request-card__note">
                  {request.taskStatus === "failed"
                    ? `${request.taskCode} failed (it was assigned to ${request.employeeName}). Forward the request again to reassign it.`
                    : `${request.taskCode}, assigned to ${request.employeeName}`}
                </p>
              )}
              {request.status === "rejected" && (
                <p className="request-card__note">Reason: {request.rejectReason}</p>
              )}

              {request.status === "new" && (
                <div className="employees-actions">
                  <button type="button" className="request-forward" disabled={busyId === request.id} onClick={() => onForward(request)}>
                    Forward to employee
                  </button>
                  <button type="button" className="employees-action--danger" disabled={busyId === request.id} onClick={() => handleReject(request)}>
                    Reject
                  </button>
                </div>
              )}
              {request.status === "rejected" && (
                <div className="employees-actions">
                  <button type="button" disabled={busyId === request.id} onClick={() => changeStatus(request, "reopen")}>
                    Reopen
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default RequestsSection;
