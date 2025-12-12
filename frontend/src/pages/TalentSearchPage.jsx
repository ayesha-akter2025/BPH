import React, { useState, useContext } from "react";
import api from "../api/axiosConfig";
import { AuthContext } from "../context/AuthContext";

export default function TalentSearchPage(){
  const { user } = useContext(AuthContext);
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState("");

  const search = async (e) => {
    e.preventDefault();
    try{
      const res = await api.get(`/talent/search?q=${encodeURIComponent(q)}`);
      setResults(res.data.results);
    }catch(err){ alert("Error searching"); }
  };

  const invite = async (studentId, jobId) => {
    if(!jobId){ jobId = prompt("Enter Job ID to invite for (or leave blank)"); }
    try{
      await api.post("/talent/invitations", { studentId, jobId, message });
      alert("Invitation sent");
    }catch(err){ alert("Error sending"); }
  };

  if(!user) return <div>Please login</div>;
  if(user.role !== "recruiter") return <div>Only recruiters can search talent</div>;

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h2 className="text-2xl mb-4">Talent Search</h2>
      <form onSubmit={search} className="flex gap-2 mb-4">
        <input value={q} onChange={(e)=>setQ(e.target.value)} placeholder="skills, department or interests" className="flex-1 p-2 border"/>
        <button type="submit" className="px-3 bg-blue-600 text-white rounded">Search</button>
      </form>
      <div className="mb-4">
        <input value={message} onChange={(e)=>setMessage(e.target.value)} placeholder="Invitation message (optional)" className="w-full p-2 border"/>
      </div>
      <div className="space-y-4">
        {results.map(r => (
          <div key={r._id} className="border p-3 rounded">
            <div className="flex justify-between">
              <div>
                <div className="font-bold">{r.user?.name} ({r.user?.userId})</div>
                <div className="text-sm text-gray-600">{r.department} • Skills: {r.skills?.join(", ")}</div>
              </div>
              <div className="flex gap-2">
                <button onClick={()=>invite(r.user._id)} className="px-3 py-1 bg-green-600 text-white rounded">Invite</button>
                <a href={`/profile/view/${r.user.userId}`} className="px-3 py-1 bg-gray-200 rounded">View</a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
