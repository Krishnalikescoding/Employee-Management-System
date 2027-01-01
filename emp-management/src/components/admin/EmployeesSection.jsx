import React, { useCallback, useEffect, useState } from "react";
import {
  createEmployeeRequest,
  deleteEmployeeRequest,
  getEmployeesRequest,
  updateEmployeeRequest,
  updateEmployeeStatusRequest,
} from "../../api/api.js";
import EmptyState from "../shared/EmptyState.jsx";
import "../../css/Employees.css";

const EMPTY_FORM = {
  firstName: "",
  lastName: "",
  email: "",
  phoneNumber: "",
  designation: "",
  joiningDate: "",
  password: "",
};

// Employees tab: add, edit, deactivate, reactivate and delete employees.
const EmployeesSection = ({ onEmployeesChanged }) => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  // null = form closed, otherwise "add" or "edit".
  const [formMode, setFormMode] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // The employee being changed right now; their buttons are disabled meanwhile.
  const [busyId, setBusyId] = useState(null);

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getEmployeesRequest();
      setEmployees(data.employees);
    } catch (err) {
      setError(err.message || "Failed to load employees");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  const closeForm = () => {
    setFormMode(null);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const openAdd = () => {
    setNotice("");
    setForm(EMPTY_FORM);
    setFormError("");
    setFormMode("add");
  };

  const openEdit = (employee) => {
    setNotice("");
    setForm({
      firstName: employee.firstName,
      lastName: employee.lastName,
      phoneNumber: employee.phoneNumber,
      designation: employee.designation,
    });
    setFormError("");
    setEditingId(employee.id);
    setFormMode("edit");
  };

  // setField("email") returns the change handler for the email input.
  const setField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    if (formMode === "add") {
      if (
        !form.firstName.trim() ||
        !form.lastName.trim() ||
        !form.email.trim() ||
        !form.phoneNumber.trim() ||
        !form.designation.trim() ||
        !form.joiningDate ||
        !form.password
      ) {
        return setFormError("Please fill in all required fields");
      }
      if (form.password.length < 8) {
        return setFormError("Temporary password must be at least 8 characters");
      }
    } else if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.phoneNumber.trim() ||
      !form.designation.trim()
    ) {
      return setFormError("Please fill in all required fields");
    }

    setSubmitting(true);
    try {
      let result;
      if (formMode === "add") {
        result = await createEmployeeRequest({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          phoneNumber: form.phoneNumber.trim(),
          designation: form.designation.trim(),
          joiningDate: form.joiningDate,
          password: form.password,
        });
        setNotice(
          `${result.employee.employeeId} added. Share the temporary password securely with ${result.employee.fullName}.`
        );
      } else {
        result = await updateEmployeeRequest(editingId, {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          phoneNumber: form.phoneNumber.trim(),
          designation: form.designation.trim(),
        });
        setNotice(`Updated details for ${result.employee.fullName}.`);
      }

      closeForm();
      await loadEmployees();
      onEmployeesChanged?.();
    } catch (err) {
      setFormError(err.message || "Could not save employee");
    } finally {
      setSubmitting(false);
    }
  };

  // Deactivating blocks login but keeps the employee's tasks, unlike deleting.
  const handleStatusChange = async (employee) => {
    const nextActive = !employee.isActive;
    const action = nextActive ? "Reactivate" : "Deactivate";
    const detail = nextActive
      ? "They will be able to sign in again."
      : "They will no longer be able to sign in. Their tasks and records will be preserved.";

    if (!window.confirm(`${action} ${employee.fullName} (${employee.employeeId})? ${detail}`)) {
      return;
    }

    setBusyId(employee.id);
    setNotice("");
    try {
      const { employee: updated } = await updateEmployeeStatusRequest(employee.id, nextActive);
      setNotice(
        `${updated.fullName} is now ${updated.isActive ? "active" : "deactivated"}.`
      );
      await loadEmployees();
      onEmployeesChanged?.();
    } catch (err) {
      setError(err.message || "Could not update account status");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (employee) => {
    const label = `${employee.fullName} (${employee.employeeId})`;

    if (!window.confirm(`Permanently delete ${label}? This cannot be undone.`)) {
      return;
    }

    setBusyId(employee.id);
    setNotice("");
    setError("");
    try {
      try {
        await deleteEmployeeRequest(employee.id);
      } catch (err) {
        // The backend refuses if the employee has tasks. Ask again before deleting those too.
        const taskCount = err.data?.taskCount;
        if (!taskCount) throw err;

        const confirmed = window.confirm(
          `${label} has ${taskCount} task(s). Deleting them also permanently deletes those tasks, including completed ones, with their attachments.\n\nTo keep the tasks, press Cancel and use Deactivate instead.\n\nDelete the employee and all their tasks?`
        );
        if (!confirmed) return;
        await deleteEmployeeRequest(employee.id, true);
      }

      if (editingId === employee.id) closeForm();
      setNotice(`${employee.fullName} was deleted.`);
      await loadEmployees();
      onEmployeesChanged?.();
    } catch (err) {
      setError(err.message || "Could not delete employee");
    } finally {
      setBusyId(null);
    }
  };

  const filteredEmployees = employees.filter((employee) => {
    const query = search.trim().toLowerCase();
    if (!query) return true;
    return (
      employee.fullName.toLowerCase().includes(query) ||
      employee.email.toLowerCase().includes(query)
    );
  });

  return (
    <section className="dashboard-content dashboard-section employees-section">
      <div className="dashboard-section__header">
        <div>
          <h2 className="dashboard-section__title">Employees</h2>
          <p className="dashboard-section__subtitle">
            Manage employee details and account access
          </p>
        </div>
        <button
          type="button"
          className="employees-btn employees-btn--primary"
          onClick={openAdd}
        >
          Add employee
        </button>
      </div>

      {notice && (
        <div className="employees-alert employees-alert--success" role="status">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice("")} aria-label="Dismiss message">
            ×
          </button>
        </div>
      )}

      {error && (
        <div className="employees-alert employees-alert--error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={loadEmployees}>
            Retry
          </button>
        </div>
      )}

      {formMode && (
        <form className="employees-form" onSubmit={handleSubmit}>
          <div className="employees-form__header">
            <div>
              <h3>{formMode === "add" ? "Add employee" : "Edit employee"}</h3>
              <p>
                {formMode === "add"
                  ? "An employee ID and login account will be created automatically."
                  : "Update name and contact details. Login credentials are not editable here."}
              </p>
            </div>
            <button type="button" className="employees-icon-btn" onClick={closeForm} aria-label="Close form">
              ×
            </button>
          </div>

          {formError && (
            <div className="employees-alert employees-alert--error" role="alert">
              <span>{formError}</span>
            </div>
          )}

          <div className="employees-form__grid">
            <div className="employees-field">
              <label htmlFor="employee-first-name">First name</label>
              <input
                id="employee-first-name"
                type="text"
                maxLength={100}
                value={form.firstName}
                onChange={setField("firstName")}
                required
              />
            </div>
            <div className="employees-field">
              <label htmlFor="employee-last-name">Last name</label>
              <input
                id="employee-last-name"
                type="text"
                maxLength={100}
                value={form.lastName}
                onChange={setField("lastName")}
                required
              />
            </div>

            {formMode === "add" && (
              <>
                <div className="employees-field">
                  <label htmlFor="employee-email">Email</label>
                  <input
                    id="employee-email"
                    type="email"
                    maxLength={255}
                    placeholder="name@manthaninfotech.com"
                    value={form.email}
                    onChange={setField("email")}
                    required
                  />
                </div>
                <div className="employees-field">
                  <label htmlFor="employee-phone">Phone number</label>
                  <input
                    id="employee-phone"
                    type="tel"
                    maxLength={30}
                    placeholder="+91 9876543210"
                    value={form.phoneNumber}
                    onChange={setField("phoneNumber")}
                    required
                  />
                </div>
                <div className="employees-field">
                  <label htmlFor="employee-designation">Designation</label>
                  <input
                    id="employee-designation"
                    type="text"
                    maxLength={100}
                    placeholder="e.g. Software Engineer"
                    value={form.designation}
                    onChange={setField("designation")}
                    required
                  />
                </div>
                <div className="employees-field">
                  <label htmlFor="employee-joining-date">Joining date</label>
                  <input
                    id="employee-joining-date"
                    type="date"
                    value={form.joiningDate}
                    onChange={setField("joiningDate")}
                    required
                  />
                </div>
                <div className="employees-field employees-field--full">
                  <label htmlFor="employee-password">Temporary login password</label>
                  <input
                    id="employee-password"
                    type="password"
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={72}
                    placeholder="At least 8 characters"
                    value={form.password}
                    onChange={setField("password")}
                    required
                  />
                </div>
              </>
            )}

            {formMode === "edit" && (
              <>
                <div className="employees-field">
                  <label htmlFor="employee-phone">Phone number</label>
                  <input
                    id="employee-phone"
                    type="tel"
                    maxLength={30}
                    value={form.phoneNumber}
                    onChange={setField("phoneNumber")}
                    required
                  />
                </div>
                <div className="employees-field">
                  <label htmlFor="employee-designation">Designation</label>
                  <input
                    id="employee-designation"
                    type="text"
                    maxLength={100}
                    value={form.designation}
                    onChange={setField("designation")}
                    required
                  />
                </div>
              </>
            )}
          </div>

          <div className="employees-form__actions">
            <button type="button" className="employees-btn" onClick={closeForm}>
              Cancel
            </button>
            <button
              type="submit"
              className="employees-btn employees-btn--primary"
              disabled={submitting}
            >
              {submitting
                ? "Saving…"
                : formMode === "add"
                  ? "Create employee"
                  : "Save changes"}
            </button>
          </div>
        </form>
      )}

      <div className="employees-toolbar" role="search">
        <input
          type="search"
          aria-label="Search employees by name or email"
          placeholder="Search by name or email"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <span className="employees-toolbar__count">
          Showing <strong>{filteredEmployees.length}</strong> of {employees.length}
        </span>
      </div>

      {loading ? (
        <div className="employees-skeleton" aria-busy="true" aria-label="Loading employees">
          {[1, 2, 3].map((row) => (
            <div key={row} className="skeleton skeleton-table-row" />
          ))}
        </div>
      ) : employees.length === 0 ? (
        <EmptyState
          icon="👥"
          title="No employees yet"
          message="Add your first employee to start building your team."
          actionLabel="Add employee"
          onAction={openAdd}
        />
      ) : filteredEmployees.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No matching employees"
          message="Try a different name or email."
          actionLabel="Clear search"
          onAction={() => setSearch("")}
        />
      ) : (
        <div className="employees-table-wrap">
          <table className="employees-table">
            <thead>
              <tr>
                <th>Employee ID</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Phone Number</th>
                <th>Designation</th>
                <th>Joining Date</th>
                <th>Account Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map((employee) => (
                <tr
                  key={employee.id}
                  className={employee.isActive ? "" : "employees-row--inactive"}
                >
                  <td className="employees-id">{employee.employeeId}</td>
                  <td className="employees-name">{employee.fullName}</td>
                  <td>{employee.email}</td>
                  <td>{employee.phoneNumber || "—"}</td>
                  <td>{employee.designation || "—"}</td>
                  <td>{employee.joiningDate || "—"}</td>
                  <td>
                    <span
                      className={`badge ${
                        employee.isActive ? "status-completed" : "status-failed"
                      }`}
                    >
                      {employee.isActive ? "Active" : "Deactivated"}
                    </span>
                  </td>
                  <td className="employees-actions">
                    <button
                      type="button"
                      onClick={() => openEdit(employee)}
                      disabled={busyId === employee.id}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={employee.isActive ? "employees-action--danger" : "employees-action--activate"}
                      onClick={() => handleStatusChange(employee)}
                      disabled={busyId === employee.id}
                    >
                      {busyId === employee.id
                        ? "Saving…"
                        : employee.isActive
                          ? "Deactivate"
                          : "Reactivate"}
                    </button>
                    <button
                      type="button"
                      className="employees-action--danger"
                      onClick={() => handleDelete(employee)}
                      disabled={busyId === employee.id}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};

export default EmployeesSection;
