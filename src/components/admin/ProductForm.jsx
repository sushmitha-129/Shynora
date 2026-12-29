import { useState } from "react";
import { uploadImage } from "../../services/cloudinary";
import { addProduct, updateProduct } from "../../services/api";
import { inputCls } from "../AuthLayout";
const CATS=["Earrings","Bracelets","Chains","Rings","Combo Jewelry","Birthday Gifts","Anniversary Gifts","Bouquets"];
const blank={name:"",price:"",compareAt:"",category:"",description:"",stock:"",image:"",featured:false,isActive:true};
export default function ProductForm({ editing, onSaved, onCancel }) {
  const [form,setForm]=useState(editing?{...blank,...editing,price:editing.price??"",compareAt:editing.compareAt??"",stock:editing.stock??""}:blank); const [file,setFile]=useState(null);
  const [busy,setBusy]=useState(false); const [msg,setMsg]=useState(""); const [error,setError]=useState("");
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  const submit=async(e)=>{ e.preventDefault(); setBusy(true); setError(""); setMsg("");
    try{
      let image=form.image;
      if(file){ const url=await uploadImage(file); if(!url) throw new Error("Image upload failed — paste an image URL instead"); image=url; }
      const payload={name:form.name,price:Number(form.price),compareAt:form.compareAt?Number(form.compareAt):undefined,
        category:form.category,description:form.description,stock:Number(form.stock)||0,
        image:image||"/images/combo_jewellry.png",featured:!!form.featured,isActive:form.isActive!==false};
      if(editing) await updateProduct(editing.id,payload); else await addProduct(payload);
      setMsg(editing?"Product updated ✓":"Product added ✓"); if(!editing){setForm(blank);setFile(null);} onSaved();
    }catch(err){ setError(err.message); } setBusy(false); };
  return <div className="bg-white rounded-3xl shadow-sm p-5 sm:p-8">
   <h2 className="text-2xl sm:text-3xl font-semibold mb-6">{editing?`Edit: ${editing.name}`:"Add Product"}</h2>
   {msg&&<p className="bg-green-50 border border-green-200 text-green-800 rounded-2xl px-4 py-3 mb-4 text-sm">{msg}</p>}
   {error&&<p className="bg-red-50 border border-red-200 text-red-700 rounded-2xl px-4 py-3 mb-4 text-sm">{error}</p>}
   <form onSubmit={submit} className="space-y-4">
    <input required placeholder="Product name" value={form.name} onChange={e=>set("name",e.target.value)} className={inputCls}/>
    <div className="grid grid-cols-2 gap-3">
     <input required type="number" min="1" placeholder="Price ₹" value={form.price} onChange={e=>set("price",e.target.value)} className={inputCls}/>
     <input type="number" min="0" placeholder="Compare-at ₹ (optional)" value={form.compareAt} onChange={e=>set("compareAt",e.target.value)} className={inputCls}/>
     <select required value={form.category} onChange={e=>set("category",e.target.value)} className={inputCls}>
      <option value="">Select category</option>{CATS.map(c=><option key={c}>{c}</option>)}</select>
     <input required type="number" min="0" placeholder="Stock" value={form.stock} onChange={e=>set("stock",e.target.value)} className={inputCls}/>
    </div>
    <textarea rows="3" placeholder="Description" value={form.description} onChange={e=>set("description",e.target.value)} className={inputCls}/>
    <label className="block"><span className="text-sm font-medium">Product photo (upload)</span>
     <input type="file" accept="image/*" onChange={e=>setFile(e.target.files[0]||null)} className="w-full mt-2 py-2"/></label>
    <input placeholder="…or paste image URL" value={form.image} onChange={e=>set("image",e.target.value)} className={inputCls}/>
    {(file||form.image)&&<img src={file?URL.createObjectURL(file):form.image} alt="Preview" className="w-28 h-28 object-cover rounded-2xl"/>}
    <div className="flex flex-wrap gap-5">
     <label className="flex items-center gap-2 py-2"><input type="checkbox" checked={!!form.featured} onChange={e=>set("featured",e.target.checked)} className="w-5 h-5 accent-[#2f4f46]"/> Featured (New Arrivals)</label>
     <label className="flex items-center gap-2 py-2"><input type="checkbox" checked={form.isActive!==false} onChange={e=>set("isActive",e.target.checked)} className="w-5 h-5 accent-[#2f4f46]"/> Visible in store</label>
    </div>
    <div className="flex gap-3">
     <button disabled={busy} className="flex-1 bg-[#2f4f46] text-white py-4 rounded-full min-h-[52px] font-semibold disabled:opacity-60">{busy?"Saving...":editing?"Save Changes":"Add Product"}</button>
     {editing&&<button type="button" onClick={onCancel} className="px-6 rounded-full border min-h-[52px]">Cancel</button>}
    </div>
   </form></div>;
}
