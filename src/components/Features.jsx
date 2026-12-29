import { FiTruck, FiShield, FiGift } from "react-icons/fi";
export default function Features(){
 const features=[{icon:<FiTruck/>,title:"Free Delivery",desc:"Orders Above ₹999"},{icon:<FiShield/>,title:"Secure Payment",desc:"100% Protected"},{icon:<FiGift/>,title:"Premium Packaging",desc:"Ready To Gift"}];
 return <section className="px-4 sm:px-6 md:px-12 py-6 max-w-7xl mx-auto w-full">
  <div className="grid grid-cols-3 gap-2 sm:gap-6">
   {features.map(item=><div key={item.title} className="text-center bg-[#fffaf7] rounded-3xl py-4 px-1 sm:p-5 shadow-sm">
    <div className="text-2xl sm:text-3xl flex justify-center mb-2 text-[#2f4f46]">{item.icon}</div>
    <h3 className="font-semibold text-xs sm:text-base">{item.title}</h3><p className="text-[11px] sm:text-sm text-gray-500">{item.desc}</p></div>)}
  </div></section>;
}
