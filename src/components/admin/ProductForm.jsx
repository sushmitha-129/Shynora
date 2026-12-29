import { useMemo, useRef, useState } from "react";
import { uploadImage } from "../../services/cloudinary";
import { addProduct, updateProduct } from "../../services/api";
import { inputCls } from "../AuthLayout";
const CATS=["Earrings","Bracelets","Chains","Rings","Combo Jewelry","Birthday Gifts","Anniversary Gifts","Bouquets"];
const blank={name:"",price:"",compareAt:"",category:"",description:"",stock:"",image:"",featured:false,isActive:true};

// Shrink a phone photo before saving so it fits in MongoDB if Cloudinary fails.
async function compressToDataUrl(file){
  const bmp=await createImageBitmap(file).catch(()=>null);
  if(!bmp) throw new Error("Could not read that photo. Please choose another image.");
  const scale=Math.min(1,1200/Math.max(bmp.width,bmp.height));
  const canvas=document.createElement("canvas");
  canvas.width=Math.round(bmp.width*scale); canvas.height=Math.round(bmp.height*scale);
  canvas.getContext("2d").drawImage(bmp,0,0,canvas.width,canvas.height);
  let url=canvas.toDataURL("image/jpeg",0.82);
  if(url.length>900000) url=canvas.toDataURL("image/jpeg",0.6);
  if(url.length>1200000) throw new Error("Photo is too large even after shrinking. Please choose a smaller photo.");
  return url;
}

export default function ProductForm({ editing, onSaved, onCancel }) {
  const [form,setForm]=useState(editing?{...blank,...editing,price:editing.price??"",compareAt:editing.compareAt??"",stock:editing.stock??""}:blank);
  const [file,setFile]=useState(null);
  const [busy,setBusy]=useState(false); const [msg,setMsg]=useState(""); const [error,setError]=useState("");
  const fileRef=useRef(null);
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  const preview=useMemo(()=>file?URL.createObjectURL(file):"",[file]);
  const clearPhoto=()=>{ setFile(null); set("image",""); if(fileRef.current) fileRef.current.value=""; };
  const submit=async(e)=>{ e.preventDefault(); setBusy(true); setError(""); setMsg("");
    try{
      let image=form.image;
      if(file){
        image=await uploadImage(file).catch(()=>null);
        if(!image){ image=await compressToDataUrl(file); setMsg("Photo saved directly (Cloudinary unavailable)."); }
      }
      const payload={name:form.name,price:Number(form.price),compareAt:form.compareAt?Number(form.compareAt):undefined,
        category:form.category,description:form.description,stock:Number(form.stock)||0,
        image:image||"/images/combo_jewellry.png",featured:!!form.featured,isActive:form.isActive!==false};
      if(editing) await updateProduct(editing.id,payload); else await addProduct(payload);
      setMsg(editing?"Product updated ✓":"Product added ✓");
      if(!editing){setForm(blank);clearPhoto();}
      onSaved();
    }catch(err){ setError(err.message); } setBusy(false); };
  const shownPhoto=preview||form.image;
  return <div className="bg-white rounded-3xl shadow-sm p-4 sm:p-8 w-full min-w-0 overflow-hidden">
   <h2 className="text-2xl sm:text-3xl font-semibold mb-6 break-words">{editing?`Edit: ${editing.name}`:"Add Product"}</h2>
   {msg&&<p className="bg-green-50 border border-green-200 text-green-800 rounded-2xl px-4 py-3 mb-4 text-sm">{msg}</p>}
   {error&&<p className="bg-red-50 border border-red-200 text-red-700 rounded-2xl px-4 py-3 mb-4 text-sm">{error}</p>}
   <form onSubmit={submit} className="space-y-4 w-full min-w-0">
    <input required placeholder="Product name" value={form.name} onChange={e=>set("name",e.target.value)} className={inputCls}/>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
     <input required type="number" min="1" inputMode="numeric" placeholder="Price ₹" value={form.price} onChange={e=>set("price",e.target.value)} className={inputCls}/>
     <input type="number" min="0" inputMode="numeric" placeholder="Compare-at ₹ (optional)" value={form.compareAt} onChange={e=>set("compareAt",e.target.value)} className={inputCls}/>
     <select required value={form.category} onChange={e=>set("category",e.target.value)} className={inputCls}>
      <option value="">Select category</option>{CATS.map(c=><option key={c}>{c}</option>)}</select>
     <input required type="number" min="0" inputMode="numeric" placeholder="Stock" value={form.stock} onChange={e=>set("stock",e.target.value)} className={inputCls}/>
    </div>
    <textarea rows="3" placeholder="Description" value={form.description} onChange={e=>set("description",e.target.value)} className={inputCls}/>

    <div>
     <span className="block text-sm font-medium mb-2">Product photo</span>
     <label className="block w-full cursor-pointer">
      <input ref={fileRef} type="file" accept="image/*" className="sr-only"
       onChange={e=>setFile(e.target.files?.[0]||null)}/>
      <span className="flex flex-col items-center justify-center gap-1 w-full min-h-[96px] rounded-3xl border-2 border-dashed border-[#2f4f46]/60 bg-[#f8f3ef] px-4 py-5 text-center active:bg-[#e8cfc9]/40">
       <span className="text-3xl" aria-hidden="true">🖼️</span>
       <span className="font-semibold text-[#2f4f46]">{shownPhoto?"Tap to change photo":"Tap to choose photo from gallery"}</span>
       <span className="text-xs text-gray-500">Opens your phone photos / files</span>
      </span>
     </label>
     {shownPhoto&&<div className="flex items-center gap-3 mt-3">
       <img src={shownPhoto} alt="Product preview" className="w-20 h-20 object-cover rounded-2xl shrink-0"/>
       <div className="min-w-0">
        <p className="text-sm font-medium truncate">{file?file.name:"Current photo"}</p>
        <button type="button" onClick={clearPhoto} className="text-sm text-red-600 font-semibold py-2 min-h-[44px]">Remove photo</button>
       </div></div>}
     <details className="mt-2">
      <summary className="text-sm text-gray-500 cursor-pointer py-2">Or paste an image link instead</summary>
      <input placeholder="https://... image URL" value={form.image?.startsWith("data:")?"":form.image}
       onChange={e=>{setFile(null);set("image",e.target.value);}} className={inputCls}/>
     </details>
    </div>

    <div className="flex flex-col sm:flex-row sm:flex-wrap gap-x-5">
     <label className="flex items-center gap-2 py-2.5 cursor-pointer"><input type="checkbox" checked={!!form.featured} onChange={e=>set("featured",e.target.checked)} className="w-5 h-5 accent-[#2f4f46] shrink-0"/> Featured (New Arrivals)</label>
     <label className="flex items-center gap-2 py-2.5 cursor-pointer"><input type="checkbox" checked={form.isActive!==false} onChange={e=>set("isActive",e.target.checked)} className="w-5 h-5 accent-[#2f4f46] shrink-0"/> Visible in store</label>
    </div>
    <div className="flex flex-col sm:flex-row gap-3">
     <button disabled={busy} className="flex-1 bg-[#2f4f46] text-white py-4 rounded-full min-h-[52px] font-semibold disabled:opacity-60">{busy?"Saving...":editing?"Save Changes":"Add Product"}</button>
     {editing&&<button type="button" onClick={onCancel} className="px-6 rounded-full border min-h-[52px]">Cancel</button>}
    </div>
   </form></div>;
}
