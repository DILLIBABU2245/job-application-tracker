
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/jobs";

function App() {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState({
    company: "",
    role: "",
    location: "",
    jobType: "Full-time",
    notes: ""
  });

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to load applications");
      }

      const data = await response.json();
      setJobs(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const addJob = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.company.trim() || !form.role.trim()) {
      setError("Company name and job role are required.");
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...form,
          company: form.company.trim(),
          role: form.role.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to add application");
      }

      setForm({
        company: "",
        role: "",
        location: "",
        jobType: "Full-time",
        notes: ""
      });

      setSuccess("Application added successfully!");
      await fetchJobs();
    } catch (err) {
      setError(err.message);
    }
  };

  const updateStatus = async (id, status) => {
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to update status");
      }

      setSuccess("Application status updated!");
      await fetchJobs();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteJob = async (id) => {
    if (!window.confirm("Are you sure you want to delete this application?")) {
      return;
    }

    setError("");
    setSuccess("");

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to delete application");
      }

      setSuccess("Application deleted successfully!");
      await fetchJobs();
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredJobs = useMemo(() => {
    return jobs.filter((job) => {
      const matchesSearch =
        job.company.toLowerCase().includes(search.toLowerCase()) ||
        job.role.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        filter === "All" || job.status === filter;

      return matchesSearch && matchesStatus;
    });
  }, [jobs, search, filter]);

  const countStatus = (status) =>
    jobs.filter((job) => job.status === status).length;

  return (
    <div className="app">
      <header className="header">
        <h1>Job Application Tracker</h1>
        <p>Track your job search journey in one place.</p>
      </header>

      <main className="container">
        <section className="stats">
          <div className="stat-card">
            <h3>Total Applications</h3>
            <p>{jobs.length}</p>
          </div>

          <div className="stat-card">
            <h3>Applied</h3>
            <p>{countStatus("Applied")}</p>
          </div>

          <div className="stat-card">
            <h3>Interviews</h3>
            <p>{countStatus("Interview")}</p>
          </div>

          <div className="stat-card">
            <h3>Selected</h3>
            <p>{countStatus("Selected")}</p>
          </div>

          <div className="stat-card">
            <h3>Rejected</h3>
            <p>{countStatus("Rejected")}</p>
          </div>
        </section>

        <section className="form-card">
          <h2>Add Job Application</h2>

          <form onSubmit={addJob}>
            <input
              type="text"
              name="company"
              placeholder="Company name *"
              value={form.company}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="role"
              placeholder="Job role *"
              value={form.role}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="location"
              placeholder="Location"
              value={form.location}
              onChange={handleChange}
            />

            <select
              name="jobType"
              value={form.jobType}
              onChange={handleChange}
            >
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Internship">Internship</option>
              <option value="Contract">Contract</option>
            </select>

            <textarea
              name="notes"
              placeholder="Notes (optional)"
              value={form.notes}
              onChange={handleChange}
              rows="3"
            />

            <button type="submit">Add Application</button>
          </form>
        </section>

        {error && <p className="error">{error}</p>}
        {success && <p className="success">{success}</p>}

        <section className="jobs-section">
          <h2>Your Applications</h2>

          <div className="filters">
            <input
              type="text"
              placeholder="Search company or job role..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="All">All Statuses</option>
              <option value="Applied">Applied</option>
              <option value="Interview">Interview</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
            </select>
          </div>

          {loading ? (
            <p>Loading applications...</p>
          ) : filteredJobs.length === 0 ? (
            <p>No matching applications found.</p>
          ) : (
            <div className="job-list">
              {filteredJobs.map((job) => (
                <div className="job-card" key={job._id}>
                  <div className="job-details">
                    <h3>{job.company}</h3>
                    <p>{job.role}</p>

                    {job.location && <p>Location: {job.location}</p>}
                    <p>Job Type: {job.jobType || "Full-time"}</p>
                    {job.notes && <p>Notes: {job.notes}</p>}

                    <small>Status: {job.status}</small>
                  </div>

                  <div className="job-actions">
                    <select
                      value={job.status}
                      onChange={(e) =>
                        updateStatus(job._id, e.target.value)
                      }
                    >
                      <option value="Applied">Applied</option>
                      <option value="Interview">Interview</option>
                      <option value="Selected">Selected</option>
                      <option value="Rejected">Rejected</option>
                    </select>

                    <button
                      className="delete-btn"
                      onClick={() => deleteJob(job._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
