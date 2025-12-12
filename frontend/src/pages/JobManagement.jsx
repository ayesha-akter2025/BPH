import React, { useEffect, useState } from "react";
import api from "../api/axiosConfig";
import { useNavigate } from "react-router-dom";

export default function JobManagement() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ title: "", description: "", company: "", location: "", skills: "", type: "Full-time", salaryRange: "", deadline: "" });

  useEffect(() => { fetchMyJobs(); }, []);

  const fetchMyJobs = async () => {
    try {
      const res = await api.get("/jobs/my-jobs");
      setJobs(res.data);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token"); localStorage.removeItem("user"); navigate("/login");
  };

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/jobs/${editingId}`, formData);
        alert("Job updated!");
      } else {
        await api.post("/jobs", formData);
        alert("Job posted!");
      }
      setFormData({ title: "", description: "", company: "", location: "", skills: "", type: "Full-time", salaryRange: "", deadline: "" });
      setEditingId(null);
      fetchMyJobs();
    } catch (err) {
      alert("Error saving job");
    }
  };

  const handleEdit = (job) => {
    setEditingId(job._id);
    const formattedDate = job.deadline ? new Date(job.deadline).toISOString().split("T")[0] : "";
    setFormData({ title: job.title, description: job.description, company: job.company, location: job.location, skills: job.skills?.join(", ") || "", type: job.type, salaryRange: job.salaryRange || "", deadline: formattedDate });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try { await api.delete(`/jobs/${id}`); fetchMyJobs(); } catch (err) { alert("Error deleting job"); }
  };

  const toggleStatus = async (job) => {
    try {
      const newStatus = job.status === "Open" ? "Filled" : "Open";
      await api.put(`/jobs/${job._id}`, { status: newStatus });
      fetchMyJobs();
    } catch (err) { alert("Error updating status"); }
  };

  const formatDateDisplay = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4">
      <nav className="bg-white shadow-md mb-6 p-4 rounded-lg flex justify-between items-center">
        <h2 className="text-2xl font-bold">Recruiter Hub</h2>
        <button onClick={handleLogout} className="px-4 py-2 bg-red-600 text-white rounded">Logout</button>
      </nav>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded shadow">
          <h3 className="text-xl font-bold mb-4">{editingId ? "✏️ Edit Job" : "🚀 Post New Job"}</h3>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input name="title" placeholder="Job Title" value={formData.title} onChange={handleChange} className="w-full p-2 border" required />
            <input name="company" placeholder="Company Name" value={formData.company} onChange={handleChange} className="w-full p-2 border" required />
            <div className="grid grid-cols-2 gap-2">
              <input name="location" placeholder="Location" value={formData.location} onChange={handleChange} className="p-2 border" required />
              <select name="type" value={formData.type} onChange={handleChange} className="p-2 border">
                <option>Full-time</option><option>Part-time</option><option>Internship</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input name="salaryRange" placeholder="Salary (e.g. 50k-80k)" value={formData.salaryRange} onChange={handleChange} className="p-2 border" />
              <input type="date" name="deadline" value={formData.deadline} onChange={handleChange} className="p-2 border" />
            </div>
            <input name="skills" placeholder="Skills (comma separated)" value={formData.skills} onChange={handleChange} className="w-full p-2 border" />
            <textarea name="description" placeholder="Job Description" rows="4" value={formData.description} onChange={handleChange} className="w-full p-2 border" required />
            <button type="submit" className="w-full py-2 bg-blue-600 text-white rounded">{editingId ? "Save Changes" : "Post Job"}</button>
            {editingId && <button type="button" onClick={() => { setEditingId(null); setFormData({ title: "", description: "", company: "", location: "", skills: "", type: "Full-time", salaryRange: "", deadline: "" }); }} className="w-full py-2 bg-gray-400 text-white rounded">Cancel</button>}
          </form>
        </div>

        <div className="bg-white p-6 rounded shadow">
          <h3 className="text-xl font-bold mb-4">Your Listings ({jobs.length})</h3>
          <div className="space-y-4 max-h-[600px] overflow-y-auto">
            {jobs.length === 0 ? <p className="text-gray-500">No jobs posted yet.</p> : jobs.map(job => (
              <div key={job._id} className={`border rounded-lg p-4 ${job.status === "Filled" ? "bg-gray-100" : ""}`}>
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-bold text-lg">{job.title}</h4>
                  <span className={`px-2 py-1 rounded text-sm ${job.status === "Open" ? "bg-green-100 text-green-800" : "bg-gray-300"}`}>{job.status}</span>
                </div>
                <p className="text-gray-600 text-sm">{job.company} • {job.location} • {job.type}</p>
                <p className="text-sm font-semibold">💰 {job.salaryRange} • 📅 {formatDateDisplay(job.deadline)}</p>
                <div className="flex gap-2 mt-3">
                  <button onClick={() => toggleStatus(job)} className="px-3 py-1 bg-yellow-500 text-white rounded text-sm">{job.status === "Open" ? "Close" : "Re-open"}</button>
                  <button onClick={() => handleEdit(job)} className="px-3 py-1 bg-blue-500 text-white rounded text-sm">Edit</button>
                  <button onClick={() => handleDelete(job._id)} className="px-3 py-1 bg-red-500 text-white rounded text-sm">Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
