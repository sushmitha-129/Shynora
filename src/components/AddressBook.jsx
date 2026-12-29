/* eslint-disable react-refresh/only-export-components */
import { useEffect, useState } from "react";
import { api } from "../services/api";
import { inputCls } from "./AuthLayout";

export const INDIAN_STATES=["Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Andaman and Nicobar Islands","Chandigarh","Dadra and Nagar Haveli and Daman and Diu","Delhi","Jammu and Kashmir","Ladakh","Lakshadweep","Puducherry"];
export const blankAddress={fullName:"",phone:"",pincode:"",house:"",street:"",landmark:"",city:"",state:"",type:"Home",isDefault:false};
export const formatAddress=a=>a?[a.house,a.street,a.landmark&&`Near ${a.landmark}`,a.city,a.state,a.pincode].filter(Boolean).join(", "):"";

export function AddressForm({initial,onSave,onCancel,saveLabel="Save Address"}){
 const [form,setForm]=useState({...blankAddress,...(initial||{})});
 const [busy,setBusy]=useState(false); const [msg,setMsg]=useState(""); const [error,setError]=useState("");
 const set=(k,v)=>setForm(f=>({...f,[k]:v}));
 const lookupPin=async(pin)=>{
  if(!/^\d{6}$/.test(pin)) return;
  try{ const r=await fetch(`https://api.postalpincode.in/pincode/${pin}`); const d=await r.json();
   const po=d?.[0]?.PostOffice?.[0];
   if(po){ setForm(f=>({...f,city:f.city||po.District||po.Block||"",state:po.State||f.state,street:f.street||po.Name||""})); setMsg(`PIN found: ${po.District}, ${po.State}. Please check and edit if needed.`); }
   else setMsg("PIN not found automatically — please fill city and state manually.");
  }catch{ setMsg("Could not auto-fill from PIN — please fill city and state manually."); }
 };
 const useLocation=()=>{
  setError(""); setMsg("");
  if(!navigator.geolocation){ setError("Location is not supported on this device. Please fill the address manually."); return; }
  setBusy(true);
  navigator.geolocation.getCurrentPosition(async(pos)=>{
   try{
    const {latitude,longitude}=pos.coords;
    const r=await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`,{headers:{Accept:"application/json"}});
    const d=await r.json(); const a=d.address||{};
    setForm(f=>({...f,
      house:f.house||[a.house_number,a.building].filter(Boolean).join(", "),
      street:[a.road,a.neighbourhood,a.suburb].filter(Boolean).join(", ")||f.street,
      landmark:f.landmark||a.amenity||"",
      city:a.city||a.town||a.village||a.county||f.city,
      state:a.state||f.state,
      pincode:(a.postcode||"").replace(/\D/g,"").slice(0,6)||f.pincode}));
    setMsg("Location filled below. Please add house/flat number and check everything before saving.");
   }catch{ setError("We got your location but could not convert it to an address. Please fill manually."); }
   setBusy(false);
  },(err)=>{
   setBusy(false);
   setError(err.code===1?"Location permission was denied. You can allow location in browser settings, or fill the address manually below.":"Could not fetch your location. Please fill the address manually below.");
  },{enableHighAccuracy:true,timeout:12000,maximumAge:60000});
 };
 const submit=async(e)=>{ e.preventDefault(); setBusy(true); setError("");
  try{ await onSave({...form,phone:form.phone.replace(/\D/g,"").slice(-10)}); }
  catch(err){ setError(err.message); } setBusy(false); };
 const label="block min-w-0"; const labelText="block text-sm font-medium mb-1.5";
 return <form onSubmit={submit} className="space-y-4 w-full min-w-0">
  <button type="button" onClick={useLocation} disabled={busy}
   className="w-full min-h-[52px] rounded-full border-2 border-[#2f4f46] text-[#2f4f46] font-semibold px-4 py-3 bg-[#f8f3ef] disabled:opacity-60">
   📍 Use my current location</button>
  <p className="text-xs text-gray-500 -mt-2">We only use it to fill this form. You can edit everything after.</p>
  {msg&&<p className="bg-green-50 border border-green-200 text-green-800 rounded-2xl px-4 py-3 text-sm">{msg}</p>}
  {error&&<p role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-2xl px-4 py-3 text-sm">{error}</p>}
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
   <label className={label}><span className={labelText}>Full name *</span>
    <input required autoComplete="name" placeholder="e.g. Sushmitha C" value={form.fullName} onChange={e=>set("fullName",e.target.value)} className={inputCls}/></label>
   <label className={label}><span className={labelText}>Mobile number *</span>
    <input required inputMode="numeric" autoComplete="tel" maxLength={13} placeholder="10-digit mobile" value={form.phone} onChange={e=>set("phone",e.target.value)} className={inputCls}/></label>
   <label className={label}><span className={labelText}>PIN code *</span>
    <input required inputMode="numeric" autoComplete="postal-code" maxLength={6} placeholder="6-digit PIN" value={form.pincode}
     onChange={e=>{const v=e.target.value.replace(/\D/g,"").slice(0,6);set("pincode",v);if(v.length===6)lookupPin(v);}} className={inputCls}/></label>
   <label className={label}><span className={labelText}>House / Flat / Building *</span>
    <input required autoComplete="address-line1" placeholder="Flat, house no., building" value={form.house} onChange={e=>set("house",e.target.value)} className={inputCls}/></label>
   <label className={`${label} sm:col-span-2`}><span className={labelText}>Street / Area / Locality *</span>
    <input required autoComplete="address-line2" placeholder="Street, area, locality" value={form.street} onChange={e=>set("street",e.target.value)} className={inputCls}/></label>
   <label className={`${label} sm:col-span-2`}><span className={labelText}>Landmark (optional)</span>
    <input placeholder="Near school, temple, mall..." value={form.landmark} onChange={e=>set("landmark",e.target.value)} className={inputCls}/></label>
   <label className={label}><span className={labelText}>City *</span>
    <input required autoComplete="address-level2" placeholder="City" value={form.city} onChange={e=>set("city",e.target.value)} className={inputCls}/></label>
   <label className={label}><span className={labelText}>State *</span>
    <select required autoComplete="address-level1" value={form.state} onChange={e=>set("state",e.target.value)} className={inputCls}>
     <option value="">Select state</option>{INDIAN_STATES.map(s=><option key={s} value={s}>{s}</option>)}
     {form.state&&!INDIAN_STATES.includes(form.state)&&<option value={form.state}>{form.state}</option>}
    </select></label>
  </div>
  <div>
   <span className={labelText}>Address type</span>
   <div className="flex gap-2">{["Home","Work","Other"].map(t=>
    <button key={t} type="button" onClick={()=>set("type",t)}
     className={`flex-1 min-h-[48px] rounded-full font-semibold border ${form.type===t?"bg-[#2f4f46] text-white border-[#2f4f46]":"bg-white border-[#e3d5cf]"}`}>{t}</button>)}
   </div>
  </div>
  <label className="flex items-center gap-3 py-1 cursor-pointer">
   <input type="checkbox" checked={!!form.isDefault} onChange={e=>set("isDefault",e.target.checked)} className="w-5 h-5 accent-[#2f4f46] shrink-0"/>
   <span className="text-sm">Make this my default address</span></label>
  <div className="flex flex-col sm:flex-row gap-3">
   <button disabled={busy} className="flex-1 bg-[#2f4f46] text-white py-4 rounded-full min-h-[52px] font-semibold disabled:opacity-60">{busy?"Please wait...":saveLabel}</button>
   {onCancel&&<button type="button" onClick={onCancel} className="px-7 rounded-full border min-h-[52px]">Cancel</button>}
  </div>
 </form>;
}

// Saved-address manager. In checkout pass selectedId/onSelect to pick one.
export default function AddressBook({selectedId,onSelect,compact=false}){
 const [addresses,setAddresses]=useState(null); const [editing,setEditing]=useState(null); const [adding,setAdding]=useState(false);
 const [error,setError]=useState("");
 const load=()=>api("/api/addresses").then(d=>{ setAddresses(d.addresses);
   if(onSelect&&d.addresses.length&&!d.addresses.some(a=>a.id===selectedId)){
     const def=d.addresses.find(a=>a.isDefault)||d.addresses[0]; onSelect(def); }
 }).catch(e=>{setAddresses([]);setError(e.message);});
 useEffect(load,[]); // eslint-disable-line
 const save=async(data)=>{
   if(editing?.id){ const d=await api(`/api/addresses/${editing.id}`,{method:"PATCH",body:JSON.stringify(data)}); setEditing(null);
     if(onSelect) onSelect(d.address); }
   else { const d=await api("/api/addresses",{method:"POST",body:JSON.stringify(data)}); setAdding(false);
     if(onSelect) onSelect(d.address); }
   load(); };
 const remove=async(a)=>{ if(!window.confirm("Delete this address?")) return;
   await api(`/api/addresses/${a.id}`,{method:"DELETE"}); load(); };
 if(addresses===null) return <p className="text-gray-500">Loading saved addresses...</p>;
 return <div className="w-full min-w-0">
  {error&&<p className="bg-red-50 border border-red-200 text-red-700 rounded-2xl px-4 py-3 mb-4 text-sm">{error}</p>}
  {addresses.length===0&&!adding&&<p className="text-gray-500 mb-4">No saved address yet. Add one below — it will be saved for next time.</p>}
  <div className={`grid grid-cols-1 ${compact?"":"md:grid-cols-2"} gap-3 mb-4`}>
   {addresses.map(a=>{
    const selected=onSelect&&selectedId===a.id;
    return <div key={a.id} className={`border rounded-3xl p-4 min-w-0 ${selected?"border-[#2f4f46] ring-2 ring-[#2f4f46]/20 bg-[#f8f3ef]":"border-[#e3d5cf] bg-white"}`}>
     <label className={`flex gap-3 items-start ${onSelect?"cursor-pointer":""}`}>
      {onSelect&&<input type="radio" name="saved-address" checked={!!selected} onChange={()=>onSelect(a)} className="mt-1 w-5 h-5 accent-[#2f4f46] shrink-0"/>}
      <span className="min-w-0">
       <span className="font-semibold flex flex-wrap items-center gap-2">{a.fullName}
        <span className="text-[11px] bg-[#e8cfc9] text-[#2f4f46] px-2 py-0.5 rounded-full font-semibold">{a.type||"Home"}</span>
        {a.isDefault&&<span className="text-[11px] bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-semibold">Default</span>}</span>
       <span className="block text-sm text-gray-600 mt-1 break-words">{formatAddress(a)}</span>
       <span className="block text-sm text-gray-600">Phone: {a.phone}</span>
      </span>
     </label>
     <div className="flex gap-2 mt-3">
      <button type="button" onClick={()=>{setEditing(a);setAdding(false);}} className="px-4 py-2 rounded-full border min-h-[44px] text-sm font-semibold">Edit</button>
      <button type="button" onClick={()=>remove(a)} className="px-4 py-2 rounded-full border min-h-[44px] text-sm text-red-600">Delete</button>
     </div>
    </div>;})}
  </div>
  {editing
    ? <div className="border border-[#e3d5cf] rounded-3xl p-4 sm:p-6 bg-[#fffaf7]"><h3 className="font-semibold text-lg mb-4">Edit address</h3>
       <AddressForm key={editing.id} initial={editing} onSave={save} onCancel={()=>setEditing(null)} saveLabel="Save Changes"/></div>
    : adding
    ? <div className="border border-[#e3d5cf] rounded-3xl p-4 sm:p-6 bg-[#fffaf7]"><h3 className="font-semibold text-lg mb-4">Add a new address</h3>
       <AddressForm onSave={save} onCancel={addresses.length?()=>setAdding(false):null} saveLabel="Save & Use This Address"/></div>
    : addresses.length===0 ? null : <button type="button" onClick={()=>setAdding(true)}
       className="w-full min-h-[52px] rounded-full border-2 border-dashed border-[#2f4f46]/50 text-[#2f4f46] font-semibold px-4 py-3">+ Add a new address</button>}
  {addresses.length===0&&!adding&&!editing&&
   <div className="mt-4"><AddressForm onSave={save} saveLabel="Save & Use This Address"/></div>}
 </div>;
}
