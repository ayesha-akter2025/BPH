import React, { useEffect, useState, useContext } from "react";
import api from "../api/axiosConfig";
import { AuthContext } from "../context/AuthContext";

export default function CompanyProfilePage(){
  const { user } = useContext(AuthContext);
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ name: "", industry: "", description: "", location: "", companySize: "", website: "" });

  useEffect(()=>{ fetchProfile(); }, []);

  async function fetchProfile(){
    try{
      const res = await api.get("/company/profile");
      setProfile(res.data.profile);
      if(res.data.profile) setForm({ name: res.data.profile.name || "", industry: res.data.profile.industry||"", description: res.data.profile.description||"", location: res.data.profile.location||"", companySize: res.data.profile.companySize||"", website: res.data.profile.website||"" });
    }catch(err){ console.error(err); }
  }

  async function save(e){
    e.preventDefault();
    try{
      const res = await api.post("/company/profile", form);
      setProfile(res.data.profile);
      alert("Saved");
    }catch(err){ alert("Error"); }
  }

  const onChange = (e)=> setForm({...form,[e.target.name]: e.target.value});

  if(!user) return <div>Please login</div>;
  if(user.role !== "recruiter") return <div>Only recruiters</div>;

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <h2 className="text-2xl mb-4">Company Profile</h2>
      <form onSubmit={save} className="space-y-3">
        <input name="name" value={form.name} onChange={onChange} placeholder="Company name" className="w-full p-2 border"/>
        <input name="industry" value={form.industry} onChange={onChange} placeholder="Industry" className="w-full p-2 border"/>
        <input name="location" value={form.location} onChange={onChange} placeholder="Location" className="w-full p-2 border"/>
        <input name="companySize" value={form.companySize} onChange={onChange} placeholder="Company size" className="w-full p-2 border"/>
        <input name="website" value={form.website} onChange={onChange} placeholder="Website" className="w-full p-2 border"/>
        <textarea name="description" value={form.description} onChange={onChange} placeholder="Description" className="w-full p-2 border" rows={6}/>
        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Save</button>
      </form>
    </div>
  );
}
