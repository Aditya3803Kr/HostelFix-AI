import { useEffect, useState } from "react";
import api from "./api/api";
import "./App.css";
import { supabase } from "./lib/supabase";

const CATEGORIES = ["Electrical", "Plumbing", "Furniture", "Cleaning", "Internet", "Other"];
const PRIORITIES = ["Low", "Medium", "High"];

const INITIAL_COMPLAINTS = [
  { id: 1, title: "Ceiling fan not working", category: "Electrical", location: "Block A, Room 204", date: "2026-10-18", status: "Open", priority: "High", description: "Fan stopped running since yesterday." },
  { id: 2, title: "Leaking tap in washroom", category: "Plumbing", location: "Block A, 2nd Floor Washroom", date: "2026-10-16", status: "In Progress", priority: "Medium", description: "Tap drips continuously." },
  { id: 3, title: "Faulty tube light", category: "Electrical", location: "Block A, Room 204", date: "2026-10-12", status: "Resolved", priority: "Low", description: "Tube light flickers." },
  { id: 4, title: "Broken study chair", category: "Furniture", location: "Block A, Room 204", date: "2026-10-09", status: "In Progress", priority: "Low", description: "Chair leg is loose." },
  { id: 5, title: "Wi-Fi disconnects frequently", category: "Internet", location: "Block A, Corridor", date: "2026-10-05", status: "Open", priority: "Medium", description: "Drops every few minutes at night." },
  { id: 6, title: "Dirty common room floor", category: "Cleaning", location: "Block A, Common Room", date: "2026-10-01", status: "Resolved", priority: "Low", description: "Floor not cleaned for days." },
];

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

function Header({ onSubmitClick }) {
  return (
    <header className="header">
      <div>
        <h1>Welcome back, Arjun 👋</h1>
        <p className="muted">Here's an overview of your hostel complaints.</p>
      </div>
      <div className="header-right">
        <button className="btn btn-primary" onClick={onSubmitClick}>+ Submit Complaint</button>
        <div className="profile-chip">
          <span className="avatar">AR</span>
          <div className="profile-info">
            <strong>Arjun R.</strong>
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

function ComplaintRow({ complaint }) {
const [showDetails, setShowDetails] = useState(false);

return (
<>
<li
className="complaint-row"
onClick={() => setShowDetails(!showDetails)}
style={{ cursor: "pointer" }}
title="Click to view complaint details"
> <div className="complaint-main"> <strong>{complaint.title}</strong> <span className="muted">
{complaint.category} · {complaint.location} </span> </div>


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
      <p>
        <strong>Description:</strong>{" "}
        {complaint.description || "No description available."}
      </p>
      <p>
        <strong>Submitted on:</strong>{" "}
        {formatDate(complaint.date)}
      </p>
    </li>
  )}
</>


);
}


function ComplaintList({ title, complaints, extra }) {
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
          {complaints.map((c) => <ComplaintRow key={c.id} complaint={c} />)}
        </ul>
      )}
    </section>
  );
}

function ComplaintModal({ onClose, onAdd }) {
  const [form, setForm] = useState({
    title: "", category: "", location: "", priority: "Medium", description: "",
  });
  const [errors, setErrors] = useState({});

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (!form.title.trim()) next.title = "Title is required.";
    if (!form.category) next.category = "Select a category.";
    if (!form.location.trim()) next.location = "Location is required.";
    if (!form.description.trim()) next.description = "Description is required.";
    setErrors(next);
    if (Object.keys(next).length === 0) onAdd(form);
  };

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSubmit} noValidate>
        <div className="modal-head">
          <h3>Submit a Complaint</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <label>
          Title
          <input value={form.title} onChange={update("title")} placeholder="e.g. Broken window latch" />
          {errors.title && <span className="error">{errors.title}</span>}
        </label>

        <div className="form-grid">
          <label>
            Category
            <select value={form.category} onChange={update("category")}>
              <option value="">Select category</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
            {errors.category && <span className="error">{errors.category}</span>}
          </label>
          <label>
            Priority
            <select value={form.priority} onChange={update("priority")}>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
        </div>

        <label>
          Location
          <input value={form.location} onChange={update("location")} placeholder="e.g. Block A, Room 204" />
          {errors.location && <span className="error">{errors.location}</span>}
        </label>

        <label>
          Description
          <textarea rows="4" value={form.description} onChange={update("description")} placeholder="Describe the issue" />
          {errors.description && <span className="error">{errors.description}</span>}
        </label>

        <p className="muted note">Prototype only: complaints are kept in browser memory and reset on refresh.</p>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">Submit</button>
        </div>
      </form>
    </div>
  );
}

function ProfileView() {
  const rows = [
    ["Name", "Arjun R."], ["Role", "Student"], ["Hostel", "Block A"],
    ["Room", "204"], ["Email", "arjun@example.com"],
  ];
  return (
    <section className="panel">
      <div className="panel-head"><h3>Profile</h3></div>
      <dl className="profile-list">
        {rows.map(([k, v]) => (
          <div key={k}><dt className="muted">{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <p className="muted note">Sample data. Editing the profile is not implemented yet.</p>
    </section>
  );
}

export default function App() {
  const [complaints, setComplaints] = useState(INITIAL_COMPLAINTS);
  const [view, setView] = useState("Dashboard");
  const [modalOpen, setModalOpen] = useState(false);
  const [filter, setFilter] = useState("All");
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
  const [backendStatus, setBackendStatus] = useState("checking");

useEffect(() => {
  let isMounted = true;

  // Check whether the backend is running.
  api.get("/health")
    .then((response) => {
      if (isMounted && response.data?.status === "healthy") {
        setBackendStatus("connected");
      } else if (isMounted) {
        setBackendStatus("error");
      }
    })
    .catch(() => {
      if (isMounted) {
        setBackendStatus("error");
      }
    });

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

  const filtered = filter === "All" ? sorted : sorted.filter((c) => c.status === filter);

  return (
    <div className="app">
      <Sidebar active={modalOpen ? "Submit Complaint" : view} onNavigate={handleNavigate} />
      <div className="main">
        <Header onSubmitClick={() => setModalOpen(true)} />
        <main className="content">
          <div
            role="status"
            aria-live="polite"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              marginBottom: "16px",
              padding: "8px 12px",
              borderRadius: "999px",
              fontSize: "13px",
              fontWeight: 600,
              backgroundColor:
                backendStatus === "connected" ? "#e8f7ee" :
                backendStatus === "error" ? "#fdecec" : "#f1f3f5",
              color:
                backendStatus === "connected" ? "#187443" :
                backendStatus === "error" ? "#b42318" : "#495057",
            }}
          >
            <span
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                backgroundColor:
                  backendStatus === "connected" ? "#22a06b" :
                  backendStatus === "error" ? "#d92d20" : "#98a2b3",
              }}
            />
            Backend: {
              backendStatus === "connected" ? "Connected" :
              backendStatus === "error" ? "Connection failed" : "Checking..."
            }
          </div>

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
                extra={<button className="link-btn" onClick={() => setView("My Complaints")}>View all</button>}
              />
            </>
          )}

          {view === "My Complaints" && (
            <ComplaintList
              title="My Complaints"
              complaints={filtered}
              extra={
                <select className="filter" value={filter} onChange={(e) => setFilter(e.target.value)}>
                  {["All", "Open", "In Progress", "Resolved"].map((s) => <option key={s}>{s}</option>)}
                </select>
              }
            />
          )}

          {view === "Profile" && <ProfileView />}
        </main>
      </div>

      {modalOpen && <ComplaintModal onClose={() => setModalOpen(false)} onAdd={addComplaint} />}
    </div>
  );
}