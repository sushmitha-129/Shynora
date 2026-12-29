/* eslint-disable react-refresh/only-export-components */
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";

export function AuthLayout({ title, subtitle, children, footer }) {
  return <div className="min-h-[calc(100vh-76px)] px-4 py-6 sm:py-10 flex items-center justify-center w-full">
   <div className="w-full max-w-4xl grid md:grid-cols-2 bg-[#fffaf7] rounded-[32px] shadow-xl overflow-hidden">
    <div className="relative bg-[#2f4f46] text-white p-7 sm:p-10 flex md:flex-col items-center md:items-start gap-5 md:justify-between overflow-hidden">
     <div className="relative z-10">
      <Link to="/" className="text-2xl font-serif tracking-widest">SHYNORA</Link>
      <p className="mt-2 md:mt-6 text-[#e8cfc9] text-sm sm:text-base max-w-xs">Anti-tarnish, waterproof jewellery — gift beautifully, celebrate effortlessly.</p>
      <ul className="hidden md:block mt-8 space-y-3 text-sm text-white/90">
       <li>✓ Verified, secure account</li><li>✓ Track every order live</li><li>✓ Gift-ready premium packing</li>
      </ul>
     </div>
     <img src="/images/hero-girl.png" alt="" className="w-24 sm:w-32 md:w-full md:max-w-[300px] object-contain md:self-center relative z-10"/>
     <div className="absolute -right-16 -top-16 w-56 h-56 rounded-full bg-[#e8cfc9]/20"/>
     <div className="absolute -left-20 -bottom-24 w-64 h-64 rounded-full bg-white/10"/>
    </div>
    <div className="p-6 sm:p-10">
     <h1 className="text-3xl sm:text-4xl font-serif text-[#2f4f46]">{title}</h1>
     <p className="text-gray-500 mt-2 mb-7">{subtitle}</p>
     {children}
     {footer && <div className="mt-7 text-center text-sm">{footer}</div>}
    </div>
   </div></div>;
}
export const inputCls = "w-full max-w-full min-w-0 p-4 rounded-2xl border border-[#e3d5cf] bg-white outline-none focus:border-[#2f4f46] focus:ring-2 focus:ring-[#2f4f46]/20 min-h-[52px]";
export const btnCls = "w-full bg-[#2f4f46] text-white py-4 rounded-full text-base font-semibold min-h-[52px] disabled:opacity-60 active:scale-[.99] transition";
export function Field({ label, ...props }) {
  return <label className="block mb-4"><span className="block text-sm font-medium mb-1.5">{label}</span><input {...props} className={inputCls}/></label>;
}
export function PasswordField({ label="Password", value, onChange, placeholder, autoComplete }) {
  const [show,setShow]=useState(false);
  return <label className="block mb-4"><span className="block text-sm font-medium mb-1.5">{label}</span>
   <span className="relative block">
    <input type={show?"text":"password"} required value={value} onChange={onChange} placeholder={placeholder} autoComplete={autoComplete} className={`${inputCls} pr-14`}/>
    <button type="button" aria-label={show?"Hide password":"Show password"} onClick={()=>setShow(!show)} className="absolute right-2 top-1/2 -translate-y-1/2 p-2.5 text-gray-500">{show?<FiEyeOff size={20}/>:<FiEye size={20}/>}</button>
   </span></label>;
}
export function ErrorBox({ error }) { return error ? <p role="alert" className="bg-red-50 border border-red-200 text-red-700 rounded-2xl px-4 py-3 mb-5 text-sm">{error}</p> : null; }
export function OtpInput({ value, onChange }) {
  const refs=useRef([]);
  const set=(i,v)=>{ const d=v.replace(/\D/g,""); const next=(value||"").padEnd(6," ").split("");
    if(d.length>1){ onChange(d.slice(0,6)); refs.current[Math.min(5,d.length)]?.focus(); return; }
    next[i]=d||" "; onChange(next.join("").replace(/ /g,"")); if(d&&i<5) refs.current[i+1]?.focus(); };
  return <div className="flex gap-2 sm:gap-3 justify-between mb-5">
   {[0,1,2,3,4,5].map(i=><input key={i} ref={el=>refs.current[i]=el} inputMode="numeric" autoComplete={i===0?"one-time-code":"off"}
    aria-label={`Digit ${i+1}`} value={(value||"")[i]||""} onChange={e=>set(i,e.target.value)}
    onKeyDown={e=>{if(e.key==="Backspace"&&!(value||"")[i]&&i>0)refs.current[i-1]?.focus();}}
    className="w-full min-w-0 h-14 sm:h-16 text-center text-2xl font-bold rounded-2xl border border-[#e3d5cf] bg-white outline-none focus:border-[#2f4f46] focus:ring-2 focus:ring-[#2f4f46]/20"/>)}
  </div>;
}
export const homeFor = (user, fallback="/") => user?.role==="admin" ? "/admin" : fallback;
