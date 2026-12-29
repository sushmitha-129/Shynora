import { Link } from "react-router-dom";
const Icon=({d})=>(<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="w-9 h-9 mx-auto text-[#2f4f46]" aria-hidden="true"><path d={d}/></svg>);
const items=[
 {title:"Premium Quality",desc:"Handpicked Products",d:"M6 3h12l4 6-10 12L2 9z M2 9h20 M12 21L8 9l2.5-6 M12 21l4-12-2.5-6"},
 {title:"Customer Support",desc:"Always Here To Help",d:"M4 13a8 8 0 0 1 16 0 M3 16a2 2 0 0 1 2-2h1v6H5a2 2 0 0 1-2-2z M21 16a2 2 0 0 0-2-2h-1v6h1a2 2 0 0 0 2-2z M18 20v1a3 3 0 0 1-3 3h-3"},
 {title:"Loved By Customers",desc:"Trusted Gift Store",d:"M12 21C7 16.5 3 13.3 3 9.3A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 9 3.3c0 4-4 7.2-9 11.7z"},
 {title:"Unique Collections",desc:"Made For Every Occasion",d:"M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 15l.9 2.6L22.5 18.5l-2.6.9L19 22l-.9-2.6-2.6-.9 2.6-.9z"},
];
export default function Footer(){
 return <footer className="px-4 sm:px-6 md:px-12 py-10 max-w-7xl mx-auto w-full">
  <div className="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 text-center bg-[#fffaf7] rounded-[32px] px-4 py-8 shadow-sm">
   {items.map(i=><div key={i.title}><div className="w-16 h-16 mx-auto rounded-full bg-[#e8cfc9]/50 flex items-center justify-center mb-3"><Icon d={i.d}/></div>
    <h3 className="font-semibold text-sm sm:text-base">{i.title}</h3><p className="text-sm text-gray-500 mt-1">{i.desc}</p></div>)}
  </div>
  <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mt-8 text-sm text-gray-600">
   <Link to="/collections">Collections</Link><Link to="/orders">Track Order</Link>
   <a href="https://instagram.com/the.shynora" target="_blank" rel="noreferrer">@the.shynora</a>
  </div>
  <p className="text-center text-xs text-gray-400 mt-4">© Shynora — Anti-tarnish jewellery, made for gifting.</p>
 </footer>;
}
