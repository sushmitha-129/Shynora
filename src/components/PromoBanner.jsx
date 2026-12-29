import { Link } from "react-router-dom";
export default function PromoBanner(){
 return <section className="px-4 sm:px-6 md:px-12 pb-10 md:pb-16 max-w-7xl mx-auto w-full">
  <div className="bg-white rounded-[32px] md:rounded-[40px] overflow-hidden grid md:grid-cols-2 shadow-sm">
   <div className="bg-[#2f4f46] text-white p-7 sm:p-10 md:p-12 flex flex-col justify-center">
    <p className="uppercase text-xs tracking-widest mb-3">Shynora Collection</p>
    <h2 className="text-3xl sm:text-4xl md:text-5xl font-serif">Crafted For Every Celebration</h2>
    <p className="mt-4 text-gray-200">Elegant jewelry and curated gift hampers designed to make every moment memorable.</p>
    <Link to="/collections" className="mt-7 bg-[#e8cfc9] text-black px-6 py-3.5 rounded-full w-fit min-h-[48px]">Explore Collection</Link>
   </div>
   <img src="/images/banner.png" alt="Shynora collection" className="h-56 sm:h-72 md:h-full w-full object-cover"/>
  </div></section>;
}
