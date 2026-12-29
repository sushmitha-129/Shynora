import { Link } from "react-router-dom";
export default function Hero(){
 return <section className="px-4 sm:px-6 md:px-12 py-8 md:py-10 max-w-7xl mx-auto w-full">
  <div className="grid md:grid-cols-2 items-center gap-6 md:gap-10">
   <div className="text-center md:text-left">
    <p className="uppercase tracking-widest text-xs mb-3 text-[#2f4f46] font-semibold">New Collection</p>
    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif leading-tight">Gift Beautifully.<br/>Celebrate Effortlessly.</h1>
    <p className="mt-5 text-gray-600 text-base sm:text-lg">Thoughtfully curated jewelry, gift hampers and bouquets for every special occasion.</p>
    <Link to="/collections" className="inline-block mt-7 bg-[#2f4f46] text-white px-8 py-4 rounded-full min-h-[52px]">Shop Now</Link>
   </div>
   <div className="flex justify-center"><img src="/images/hero-girl.png" alt="Shynora jewellery" className="w-full max-w-[420px] md:max-w-[650px] object-contain"/></div>
  </div></section>;
}
