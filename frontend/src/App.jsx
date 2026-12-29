import { useEffect, useState } from "react";
import api from "./api/api";
import "./App.css";
import { supabase } from "./lib/supabase";
import Auth from "./auth";

const CATEGORIES = ["Electrical", "Plumbing", "Furniture", "Cleaning", "Internet", "Other"];
const PRIORITIES = ["Low", "Medium", "High"];



const NAV_ITEMS = ["Dashboard", "My Complaints", "Submit Complaint", "Profile"];

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const slug = (text) => text.toLowerCase().replace(/\s+/g, "-");

function Sidebar({ active, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="logo">
        <span className="logo-mark">H</span>
        <span className="logo-text">HostelFix <b>AI</b></span>
      </div>
      <nav className="nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item}
            className={`nav-item ${active === item ? "active" : ""}`}
            onClick={() => onNavigate(item)}
          >
            {item}
          </button>
        ))}
      </nav>
    </aside>
  );
}

function Header({ onSubmitClick, onLogout, user }) {
  return (
    <header className="header">
      <div><h1>Welcome back, {user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Student"} 👋</h1>
        <p className="muted">Here's an overview of your hostel complaints.</p>
      </div>
      <div className="header-right">
        <button className="btn btn-primary" onClick={onSubmitClick}>+ Submit Complaint</button>
        <button
className="btn btn-ghost"
  onClick={onLogout}
  type="button"
>
  Log out
</button>
        <div className="profile-chip">
          <span className="avatar">
  {(user?.user_metadata?.full_name || user?.email || "S")
    .charAt(0)
    .toUpperCase()}
</span>

<div className="profile-info">
  <strong>
    {user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Student"}
  </strong>
  <span className="muted">Student</span>
</div>
        </div>
      </div>
    </header>
  );
}

function StatCard({ label, value, tone }) {
  return (
    <div className="stat-card">
      <span className={`stat-dot ${tone}`} />
      <p className="muted">{label}</p>
      <h2>{value}</h2>
    </div>
  );
}

function ComplaintRow({ complaint, onEdit, onDelete }) {
  const [showDetails, setShowDetails] = useState(false);
  const [activities, setActivities] = useState([]);
  const [activityLoading, setActivityLoading] = useState(false);
  const [activityError, setActivityError] = useState("");
  useEffect(() => {
  if (!showDetails) return;

  let active = true;

  const loadActivity = async () => {
    setActivityLoading(true);
    setActivityError("");

    try {
      const response = await api.get(
        `/complaints/${complaint.id}/activity`
      );

      if (active) {
        setActivities(response.data.activities || []);
      }
    } catch (error) {
      console.error("Activity loading failed:", error);

      if (active) {
        setActivityError(
          error.response?.data?.detail || "Could not load activity history."
        );
      }
    } finally {
      if (active) {
        setActivityLoading(false);
      }
    }
  };

  loadActivity();

  return () => {
    active = false;
  };
}, [showDetails, complaint.id]);

  return (
    <>
      <li
        className="complaint-row"
        onClick={() => setShowDetails(!showDetails)}
        style={{ cursor: "pointer" }}
        title="Click to view complaint details"
      >
        <div className="complaint-main">
          <strong>{complaint.title}</strong>
          <span className="muted">
            {complaint.category} · {complaint.location}
          </span>
        </div>

        <span className="complaint-date muted">
          {formatDate(complaint.date)}
        </span>

        <div className="badges">
          <span className={`badge status-${slug(complaint.status)}`}>
            {complaint.status}
          </span>

          <span className={`badge priority-${slug(complaint.priority)}`}>
            {complaint.priority}
          </span>
        </div>
      </li>

      {showDetails && (
        <li className="complaint-details">
          <h4>Complaint Details</h4>

          <p><strong>Complaint ID:</strong> {complaint.id}</p>
          <p><strong>Title:</strong> {complaint.title}</p>
          <p><strong>Category:</strong> {complaint.category}</p>
          <p><strong>Location:</strong> {complaint.location}</p>
          <p><strong>Priority:</strong> {complaint.priority}</p>
          <p><strong>Status:</strong> {complaint.status}</p>
          <>
  <div className="activity-section">
    <h4>Complaint Activity History</h4>

    {activityLoading ? (
      <p>Loading activity...</p>
    ) : activityError ? (
      <p className="activity-error">{activityError}</p>
    ) : activities.length === 0 ? (
      <p>No activity history available yet.</p>
    ) : (
      <div className="activity-timeline">
        {activities.map((activity) => (
          <div className="activity-item" key={activity.id}>
            <div className="activity-marker"></div>

            <div className="activity-content">
              <strong>{activity.action}</strong>
              <p>{activity.details}</p>
              <span>{activity.actor_name}</span>
              <small>
                {new Date(activity.created_at).toLocaleString("en-IN")}
              </small>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
</>
          <p>
  <strong>Assigned Staff:</strong>{" "}
  {complaint.assigned_staff || "Not assigned yet"}
</p>

<div className="tracking-section">
  <h4>Complaint Progress</h4>

  <div className="tracking-steps">
    {["Open", "In Progress", "Resolved"].map((status, index) => {
      const statuses = ["Open", "In Progress", "Resolved"];
      const currentIndex = statuses.indexOf(complaint.status);
      const completed = index <= currentIndex;

      return (
        <div
          key={status}
          className={`tracking-step ${completed ? "completed" : ""}`}
        >
          <span className="tracking-dot">
            {completed ? "✓" : index + 1}
          </span>
          <span>{status}</span>
        </div>
      );
    })}
  </div>
</div>

          <p>
            <strong>Description:</strong>{" "}
            {complaint.description || "No description available."}
          </p>

          <p>
            <strong>Submitted on:</strong>{" "}
            {formatDate(complaint.date)}
          </p>

          {complaint.status === "Open" && (
            <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
              <button
                className="btn btn-primary"
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(complaint);
                }}
              >
                Edit Complaint
              </button>

              <button
                className="btn btn-danger"
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(complaint);
                }}
              >
                Delete Complaint
              </button>
            </div>
          )}
        </li>
      )}
    </>
  );
}


function ComplaintList({
  title,
  complaints,
  extra,
  onEdit,
  onDelete,
}) {
  return (
    <section className="panel">
      <div className="panel-head">
        <h3>{title}</h3>
        {extra}
      </div>

      {complaints.length === 0 ? (
        <p className="empty muted">No complaints to show.</p>
      ) : (
        <ul className="complaint-list">
          {complaints.map((c) => (
            <ComplaintRow
              key={c.id}
              complaint={c}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

function ComplaintModal({
  onClose,
  onAdd,
  complaintToEdit,
  onUpdate,
}) {
  const [form, setForm] = useState({
    title: complaintToEdit?.title || "",
    category: complaintToEdit?.category || "",
    location: complaintToEdit?.location || "",
    priority: complaintToEdit?.priority || "Medium",
    description: complaintToEdit?.description || "",
  });

  const [errors, setErrors] = useState({});

  const isEditing = Boolean(complaintToEdit);

  const update = (field) => (e) => {
    setForm((previous) => ({
      ...previous,
      [field]: e.target.value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const next = {};

    if (!form.title.trim()) {
      next.title = "Title is required.";
    }

    if (!form.category) {
      next.category = "Select a category.";
    }

    if (!form.location.trim()) {
      next.location = "Location is required.";
    }

    if (!form.description.trim()) {
      next.description = "Description is required.";
    }

    setErrors(next);

    if (Object.keys(next).length === 0) {
      if (isEditing) {
        onUpdate(form);
      } else {
        onAdd(form);
      }
    }
  };

  return (
    <div className="overlay" onClick={onClose}>
      <form
        className="modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="modal-head">
          <h3>
            {isEditing ? "Edit Complaint" : "Submit a Complaint"}
          </h3>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <label>
          Title
          <input
            value={form.title}
            onChange={update("title")}
            placeholder="e.g. Broken window latch"
          />
          {errors.title && (
            <span className="error">{errors.title}</span>
          )}
        </label>

        <div className="form-grid">
          <label>
            Category
            <select
              value={form.category}
              onChange={update("category")}
            >
              <option value="">Select category</option>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>

            {errors.category && (
              <span className="error">{errors.category}</span>
            )}
          </label>

          <label>
            Priority
            <select
              value={form.priority}
              onChange={update("priority")}
            >
              {PRIORITIES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
        </div>

        <label>
          Location
          <input
            value={form.location}
            onChange={update("location")}
            placeholder="e.g. Block A, Room 204"
          />

          {errors.location && (
            <span className="error">{errors.location}</span>
          )}
        </label>

        <label>
          Description
          <textarea
            rows="4"
            value={form.description}
            onChange={update("description")}
            placeholder="Describe the issue"
          />

          {errors.description && (
            <span className="error">{errors.description}</span>
          )}
        </label>

        <div className="modal-actions">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={onClose}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn btn-primary"
          >
            {isEditing ? "Save Changes" : "Submit"}
          </button>
        </div>
      </form>
    </div>
  );
}

function ProfileView({ user, profile, onProfileUpdated }) {
  const [fullName, setFullName] = useState(profile?.full_name || "");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);


  const handleSave = async (e) => {
    e.preventDefault();
    const trimmedName = fullName.trim();
    if (!trimmedName) {
      alert("Please enter your full name.");
      return;
    }
    if (trimmedName.length > 100) {
      alert("Name cannot exceed 100 characters.");
      return;
    }

    try {
      setSaving(true);
      const response = await api.put("/me", {
        full_name: trimmedName,
      });
      onProfileUpdated(response.data);
      setEditing(false);
      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Profile update failed:", error);
      alert(error.response?.data?.detail || "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  };

  const rows = [
    ["Email", user?.email || "Not available"],
    ["Role", profile?.role || "Not available"],
    [
      "Account Created",
      profile?.created_at
        ? new Date(profile.created_at).toLocaleDateString("en-IN")
        : "Not available",
    ],
    ["User ID", profile?.user_id || "Not available"],
  ];

  return (
    <section className="panel">
      <div className="panel-head">
        <h3>My Profile</h3>
      </div>

      <div className="profile-list">
        <div>
          <dt className="muted">Full Name</dt>
          {editing ? (
            <form onSubmit={handleSave}>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                maxLength={100}
                placeholder="Enter your full name"
                required
              />
              <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
                <button
                  className="btn btn-primary"
                  type="submit"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
                <button
                  className="btn btn-ghost"
                  type="button"
                  onClick={() => {
                    setFullName(profile?.full_name || "");
                    setEditing(false);
                  }}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <dd>{profile?.full_name || "Name not added"}</dd>
          )}
        </div>

        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="muted">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </div>

      {!editing && (
        <button
          className="btn btn-primary"
          style={{ marginTop: "20px" }}
          onClick={() => setEditing(true)}
        >
          Edit Profile
        </button>
      )}

      <p className="muted note">
        Your account role is managed by the administrator and cannot be changed
        here.
      </p>
    </section>
  );
}


function Dashboard({ onLogout, user, profile, onProfileUpdated }) {
  const [complaints, setComplaints] = useState([]);
  const [view, setView] = useState("Dashboard");
  const [modalOpen, setModalOpen] = useState(false);
  const [filter, setFilter] = useState("All");
  const [editingComplaint, setEditingComplaint] = useState(null);
useEffect(() => {
  const checkSupabaseConnection = async () => {
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      console.error("Supabase connection check failed:", error.message);
      return;
    }

    console.log(
      "Supabase connection successful!",
      data.session ? "User is logged in." : "No user is logged in yet."
    );
  };

  checkSupabaseConnection();
}, []);
  // Check whether the FastAPI backend is reachable.


useEffect(() => {
  let isMounted = true;

  // Check whether the backend is running.


  // Load complaints saved in the database.
  api.get("/complaints")
    .then((response) => {
      if (isMounted && Array.isArray(response.data?.complaints)) {
        const savedComplaints = response.data.complaints.map((complaint) => ({
          ...complaint,
          date: complaint.created_at
            ? complaint.created_at.slice(0, 10)
            : "",
        }));

        setComplaints(savedComplaints);
      }
    })
    .catch((error) => {
      console.error("Failed to load complaints:", error);
    });

  return () => {
    isMounted = false;
  };
}, []);


  const count = (status) => complaints.filter((c) => c.status === status).length;
  const sorted = [...complaints].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

  const handleNavigate = (item) => {
    if (item === "Submit Complaint") setModalOpen(true);
    else setView(item);
  };
  const handleEditComplaint = (complaint) => {
  setEditingComplaint(complaint);
  setModalOpen(true);
};

 const addComplaint = async (form) => {
  try {
    const complaintData = {
      title: form.title.trim(),
      category: form.category,
      location: form.location.trim(),
      priority: form.priority,
      description: form.description.trim(),
    };

    // Send complaint to our FastAPI backend
    const response = await api.post("/complaints", complaintData);

    // Add it to the dashboard only after the backend responds successfully
    const newComplaint = {
      id: Date.now(),
      ...response.data.complaint,
      date: new Date().toISOString().slice(0, 10),
      status: "Open",
    };

    setComplaints((previous) => [newComplaint, ...previous]);
    setModalOpen(false);
    setView("Dashboard");

    alert("Complaint submitted successfully!");
  } catch (error) {
    console.error("Complaint submission failed:", error);
    alert("Could not submit your complaint. Please check that the backend is running and try again.");
  }
};

  const handleUpdateComplaint = async (form) => {
  if (!editingComplaint) return;

  try {
    const complaintData = {
      title: form.title.trim(),
      category: form.category,
      location: form.location.trim(),
      priority: form.priority,
      description: form.description.trim(),
    };

    await api.put(
      `/complaints/${editingComplaint.id}`,
      complaintData
    );

    setComplaints((previous) =>
      previous.map((complaint) =>
        complaint.id === editingComplaint.id
          ? { ...complaint, ...complaintData }
          : complaint
      )
    );

    setModalOpen(false);
    setEditingComplaint(null);

    alert("Complaint updated successfully!");
  } catch (error) {
    console.error("Complaint update failed:", error);

    alert("Could not update complaint. Please try again.");
  }
};

  const handleDeleteComplaint = async (complaint) => {
  const confirmed = window.confirm(
    `Are you sure you want to delete "${complaint.title}"? This action cannot be undone.`
  );

  if (!confirmed) return;

  try {
    await api.delete(`/complaints/${complaint.id}`);

    setComplaints((previous) =>
      previous.filter((item) => item.id !== complaint.id)
    );

    alert("Complaint deleted successfully!");
  } catch (error) {
    console.error("Complaint deletion failed:", error);
    alert("Could not delete complaint. Please try again.");
  }
};

  const filtered = filter === "All" ? sorted : sorted.filter((c) => c.status === filter);

  return (
    <div className="app">
      <Sidebar active={modalOpen ? "Submit Complaint" : view} onNavigate={handleNavigate} />
      <div className="main">
        <Header
  onSubmitClick={() => setModalOpen(true)}
  onLogout={onLogout}
  user={user}
/>
        <main className="content">

          {view === "Dashboard" && (
            <>
              <div className="stats">
                <StatCard label="Total Complaints" value={complaints.length} tone="indigo" />
                <StatCard label="Open Complaints" value={count("Open")} tone="red" />
                <StatCard label="In Progress" value={count("In Progress")} tone="amber" />
                <StatCard label="Resolved" value={count("Resolved")} tone="green" />
              </div>
              <ComplaintList
                title="Recent Complaints"
                complaints={sorted.slice(0, 5)}
                onEdit={handleEditComplaint}
                onDelete={handleDeleteComplaint}
                extra={<button className="link-btn" onClick={() => setView("My Complaints")}>View all</button>}
              />
            </>
          )}

          {view === "My Complaints" && (
            <ComplaintList
              title="My Complaints"
              complaints={filtered}
              onEdit={handleEditComplaint}
              onDelete={handleDeleteComplaint}
              extra={
                <select className="filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
                  {["All", "Open", "In Progress", "Resolved"].map((s) => <option key={s}>{s}</option>)}
                </select>
              }
            />
          )}

          {view === "Profile" && (
  <ProfileView
    user={user}
    profile={profile}
    onProfileUpdated={onProfileUpdated}
  />
)}
        </main>
      </div>

      {modalOpen && (
  <ComplaintModal
    onClose={() => {
      setModalOpen(false);
      setEditingComplaint(null);
    }}
    onAdd={addComplaint}
    complaintToEdit={editingComplaint}
    onUpdate={handleUpdateComplaint}
  />
)}
    </div>
  );
}

function WardenDashboard({ user, onLogout, profile, onProfileUpdated }) {
  const [view, setView] = useState("Dashboard");
  const [complaints, setComplaints] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [complaintResponse, staffResponse] = await Promise.all([
        api.get("/management/complaints"),
        api.get("/management/staff"),
      ]);

      setComplaints(complaintResponse.data.complaints || []);
      setStaff(staffResponse.data.staff || []);
    } catch (error) {
      console.error("Warden dashboard loading failed:", error);
      alert("Could not load management data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  const timer = setTimeout(() => {
    loadData();
  }, 0);

  return () => clearTimeout(timer);
}, []);

  const assignStaff = async (complaintId, staffId) => {
    if (!staffId) return;

    try {
      await api.put(`/complaints/${complaintId}/assign`, {
        staff_user_id: staffId,
      });

      alert("Staff assigned successfully!");
      await loadData();
    } catch (error) {
      console.error("Assignment failed:", error);
      alert(error.response?.data?.detail || "Could not assign staff.");
    }
  };

  const updateStatus = async (complaintId, status) => {
    try {
      await api.patch(`/complaints/${complaintId}/status`, { status });
      await loadData();
    } catch (error) {
      console.error("Status update failed:", error);
      alert(error.response?.data?.detail || "Could not update status.");
    }
  };

  if (loading) return <p className="management-loading">Loading dashboard...</p>;

  const open = complaints.filter(c => c.status === "Open").length;
  const progress = complaints.filter(c => c.status === "In Progress").length;
  const resolved = complaints.filter(c => c.status === "Resolved").length;

  return (
    <div className="management-page">
      <header className="management-header">
        <div className="warden-brand-section">
    <div className="warden-brand">
      <span className="warden-logo-mark">H</span>
      <span className="warden-logo-text">
        HostelFix <b>AI</b>
      </span>
    </div>
          <h1>Warden Dashboard</h1>
          <p>Welcome back, {profile?.full_name || user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Warden"} 👋</p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
  <button
    className="btn btn-primary"
    onClick={() =>
      setView(view === "Dashboard" ? "Profile" : "Dashboard")
    }
  >
    {view === "Dashboard" ? "My Profile" : "Back to Dashboard"}
  </button>

  <button className="btn btn-danger" onClick={onLogout}>
    Logout
  </button>
</div>
      </header>
      {view === "Profile" ? (
  <ProfileView
    user={user}
    profile={profile}
    onProfileUpdated={onProfileUpdated}
  />
) : (
  <>
      <div className="management-stats">
        <div className="management-stat">
          <span>Total Complaints</span>
          <h2>{complaints.length}</h2>
        </div>
        <div className="management-stat">
          <span>Open</span>
          <h2>{open}</h2>
        </div>
        <div className="management-stat">
          <span>In Progress</span>
          <h2>{progress}</h2>
        </div>
        <div className="management-stat">
          <span>Resolved</span>
          <h2>{resolved}</h2>
        </div>
      </div>

      <section className="management-panel">
        <h2>All Hostel Complaints</h2>

        {complaints.length === 0 ? (
          <p>No complaints have been submitted yet.</p>
        ) : (
          <div className="management-table-wrap">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Complaint</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Priority</th>
                  <th>Assign Staff</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {complaints.map(c => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.title}</strong>
                      <small>{c.description}</small>
                    </td>
                    <td>{c.category}</td>
                    <td>{c.location}</td>
                    <td>{c.priority}</td>

                    <td>
                      <select
                        value={c.assigned_to || ""}
                        onChange={e => assignStaff(c.id, e.target.value)}
                      >
                        <option value="">Unassigned</option>
                        {staff.map(s => (
                          <option key={s.id} value={s.id}>
                            {s.full_name}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td>
                      <select
                        value={c.status}
                        onChange={e => updateStatus(c.id, e.target.value)}
                      >
                        <option>Open</option>
                        <option>In Progress</option>
                        <option>Resolved</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
            </section>
      </>
      )}
    </div>
  );
}

function StaffDashboard({ user, onLogout, profile, onProfileUpdated }) {
  const [view, setView] = useState("Dashboard");
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadComplaints = async () => {
    try {
      const response = await api.get("/management/complaints");
      setComplaints(response.data.complaints || []);
    } catch (error) {
      console.error("Staff dashboard loading failed:", error);
      alert("Could not load assigned complaints.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
  const timer = setTimeout(() => {
    loadComplaints();
  }, 0);

  return () => clearTimeout(timer);
}, []);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/complaints/${id}/status`, { status });
      await loadComplaints();
      alert("Complaint status updated!");
    } catch (error) {
      console.error("Status update failed:", error);
      alert(error.response?.data?.detail || "Could not update status.");
    }
  };

  if (loading) return <p className="management-loading">Loading dashboard...</p>;

  const open = complaints.filter(c => c.status === "Open").length;
  const progress = complaints.filter(c => c.status === "In Progress").length;
  const resolved = complaints.filter(c => c.status === "Resolved").length;

  return (
    <div className="management-page">
      <header className="management-header">
        <div className="staff-brand-section">
    <div className="staff-brand">
      <span className="staff-logo-mark">H</span>
      <span className="staff-logo-text">
        HostelFix <b>AI</b>
      </span>
    </div>
          <h1>Maintenance Staff Dashboard</h1>
          <p>Welcome back, {profile?.full_name || user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Staff"} 👋</p>
        </div>

        <div style={{ display: "flex", gap: "10px" }}>
  <button
    className="btn btn-primary"
    onClick={() =>
      setView(view === "Dashboard" ? "Profile" : "Dashboard")
    }
  >
    {view === "Dashboard" ? "My Profile" : "Back to Dashboard"}
  </button>

  <button className="btn btn-danger" onClick={onLogout}>
    Logout
  </button>
</div>
      </header>
      {view === "Profile" ? (
  <ProfileView
    user={user}
    profile={profile}
    onProfileUpdated={onProfileUpdated}
  />
) : (
  <>
      <div className="management-stats">
        <div className="management-stat">
          <span>Assigned Tasks</span>
          <h2>{complaints.length}</h2>
        </div>
        <div className="management-stat">
          <span>Open</span>
          <h2>{open}</h2>
        </div>
        <div className="management-stat">
          <span>In Progress</span>
          <h2>{progress}</h2>
        </div>
        <div className="management-stat">
          <span>Resolved</span>
          <h2>{resolved}</h2>
        </div>
      </div>

      <section className="management-panel">
        <h2>My Assigned Tasks</h2>

        {complaints.length === 0 ? (
          <p>No tasks have been assigned to you yet.</p>
        ) : (
          <div className="management-table-wrap">
            <table className="management-table">
              <thead>
                <tr>
                  <th>Complaint</th>
                  <th>Category</th>
                  <th>Location</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>

              <tbody>
                {complaints.map(c => (
                  <tr key={c.id}>
                    <td>
                      <strong>{c.title}</strong>
                      <small>{c.description}</small>
                    </td>
                    <td>{c.category}</td>
                    <td>{c.location}</td>
                    <td>
  <span className={`badge priority-${slug(c.priority)}`}>
    {c.priority}
  </span>
</td>

<td>
  <span className={`badge status-${slug(c.status)}`}>
    {c.status}
  </span>
</td>

                    <td>
                      <select
                        value={c.status}
                        onChange={e => updateStatus(c.id, e.target.value)}
                      >
                        <option>Open</option>
                        <option>In Progress</option>
                        <option>Resolved</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
            </section>
      </>
      )}
    </div>
  );
}

export default function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  const [profile, setProfile] = useState(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  // Load Supabase session and listen for authentication changes
  useEffect(() => {
    let active = true;

    const loadSession = async () => {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (error) {
          throw error;
        }

        if (active) {
          setSession(data.session);
        }
      } catch (error) {
        console.error("Could not load authentication session:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (active) {
        setSession(newSession);

        if (event === "PASSWORD_RECOVERY") {
          setIsPasswordRecovery(true);
        }
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Fetch logged-in user's profile and role
  useEffect(() => {
    let active = true;

    const loadProfile = async () => {
      if (!session) {
        setProfile(null);
        setProfileLoading(false);
        return;
      }

      setProfileLoading(true);
      setProfile(null);

      try {
        const response = await api.get("/me");

        if (active) {
          setProfile(response.data);
          console.log("Logged-in user profile:", response.data);
        }
      } catch (error) {
        console.error("Could not load user profile:", error);

        if (active) {
          setProfile(null);
        }
      } finally {
        if (active) {
          setProfileLoading(false);
        }
      }
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [session]);

  // Logout
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout failed:", error.message);
      alert("Could not log out. Please try again.");
    }
  };

  // Password updated successfully
  const handlePasswordUpdated = () => {
    setIsPasswordRecovery(false);
    setSession(null);
    setProfile(null);
  };

  // Initial loading
  if (loading) {
    return <p style={{ padding: 24 }}>Loading...</p>;
  }

  // Password recovery screen
  if (isPasswordRecovery) {
    return (
      <Auth
        isPasswordRecovery={true}
        onPasswordUpdated={handlePasswordUpdated}
      />
    );
  }

  // User not logged in
  if (!session) {
    return <Auth />;
  }

  // Profile loading
  if (profileLoading) {
    return <p style={{ padding: 24 }}>Loading your profile...</p>;
  }

  // Profile loading failed
  if (!profile) {
    return (
      <div style={{ padding: 24 }}>
        <h2>Unable to load your profile</h2>
        <p>Please refresh the page or log in again.</p>
        <button onClick={handleLogout}>Log out</button>
      </div>
    );
  }

  // Student Dashboard
  if (profile.role === "student") {
    return (
      <Dashboard
  onLogout={handleLogout}
  user={session.user}
  profile={profile}
  onProfileUpdated={setProfile}
/>
    );
  }

  // Warden Dashboard
  if (profile.role === "warden") {
  return (
    <WardenDashboard
      user={session.user}
      onLogout={handleLogout}
      profile={profile}
      onProfileUpdated={setProfile}
    />
  );
}

  // Maintenance Staff Dashboard
  if (profile.role === "staff") {
  return (
    <StaffDashboard
      user={session.user}
      onLogout={handleLogout}
      profile={profile}
      onProfileUpdated={setProfile}
    />
  );
}

  // Invalid role
  return (
    <div style={{ padding: 24 }}>
      <h2>Invalid user role</h2>
      <p>Please contact the administrator.</p>
      <button onClick={handleLogout}>Log out</button>
    </div>
  );
}