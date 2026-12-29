import { statusLabel } from "../services/api";
const FLOW=["placed","confirmed","dispatched","shipped","out_for_delivery","delivered"];
export default function OrderTimeline({ order }) {
  const history=order.statusHistory||[];
  const at=(s)=>history.filter(h=>h.status===s).pop()?.at;
  if(order.status==="cancelled") return <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl px-4 py-3 text-sm">This order was cancelled.</div>;
  const awaiting=["pending_payment","awaiting_payment"].includes(order.status);
  const current=awaiting?0:Math.max(0,FLOW.indexOf(order.status));
  return <div>
   {awaiting&&<p className="bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl px-4 py-3 text-sm mb-5">
    <b>{statusLabel(order.status)}:</b> your order is reserved but <b>not confirmed yet</b> — it confirms once payment is received and verified.</p>}
   <ol className="relative ml-2">
    {FLOW.map((s,i)=>{
      const done=i<current||order.status==="delivered", isCurrent=i===current&&order.status!=="delivered";
      const time=at(s);
      return <li key={s} className="relative pl-9 pb-6 last:pb-1">
       {i<FLOW.length-1&&<span className={`absolute left-[11px] top-6 bottom-0 w-0.5 ${i<current?"bg-[#2f4f46]":"bg-[#e3d5cf]"}`}/>}
       <span className={`absolute left-0 top-0.5 w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${done?"bg-[#2f4f46] text-white":isCurrent?"bg-[#e8cfc9] text-[#2f4f46] ring-4 ring-[#e8cfc9]/50":"bg-[#f0e2dc] text-gray-400"}`}>{done?"✓":i+1}</span>
       <p className={`font-medium ${isCurrent?"text-[#2f4f46]":done?"":"text-gray-400"}`}>{statusLabel(s)}{isCurrent&&!awaiting?" — current":""}</p>
       {time&&<p className="text-xs text-gray-500 mt-0.5">{new Date(time).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})}</p>}
      </li>;})}
   </ol>
   {history.length>0&&<details className="mt-3"><summary className="text-sm text-[#2f4f46] font-medium cursor-pointer py-2">Full history</summary>
    <ul className="text-sm text-gray-600 space-y-1.5 mt-1">{[...history].reverse().map((h,i)=>
     <li key={i}><b>{statusLabel(h.status)}</b>{h.note?` — ${h.note}`:""} <span className="text-gray-400">· {new Date(h.at).toLocaleString("en-IN")}</span></li>)}</ul></details>}
  </div>;
}
