import React, { useEffect, useState, useContext } from "react";
import api from "../api/axiosConfig";
import { AuthContext } from "../context/AuthContext";

export default function InvitationsPage(){
  const { user } = useContext(AuthContext);
  const [invitations, setInvitations] = useState([]);

  useEffect(()=>{ fetchInv(); }, []);

  async function fetchInv(){
    try{
      const res = await api.get("/talent/invitations");
      setInvitations(res.data.invitations);
    }catch(err){ console.error(err); }
  }

  async function respond(id, status){
    try{
      await api.patch(`/talent/invitations/${id}/respond`, { status });
      fetchInv();
    }catch(err){ alert("Error"); }
  }

  if(!user) return <div>Please login</div>;
  if(user.role !== "student") return <div>Only students</div>;

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h2 className="text-2xl mb-4">Invitations</h2>
      {invitations.length===0 ? <p>No invitations</p> : invitations.map(i => (
        <div key={i._id} className="border p-3 rounded mb-3">
          <div className="flex justify-between">
            <div>
              <div className="font-bold">{i.recruiter?.name} ({i.recruiter?.userId})</div>
              <div className="text-sm text-gray-600">{i.message}</div>
              <div className="text-sm text-gray-600">Job: {i.job? i.job.title : "—"}</div>
            </div>
            <div className="flex gap-2">
              {i.status === "pending" ? <>
                <button onClick={() => respond(i._id,"accepted")} className="px-3 py-1 bg-green-600 text-white rounded">Accept</button>
                <button onClick={() => respond(i._1,"declined")} className="px-3 py-1 bg-red-600 text-white rounded">Decline</button>
              </> : <div className="text-sm">{i.status}</div>}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
