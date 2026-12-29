import { Link } from "react-router-dom";
const categories=[["Earrings","/images/earrings.png"],["Bracelets","/images/bracelets.png"],["Chains","/images/chain.png"],["Rings","/images/rings.png"],["Combo Jewelry","/images/combo_jewellry.png"],["Birthday Gifts","/images/birthday.png"],["Anniversary Gifts","/images/anniversary.png"],["Bouquets","/images/bouquet.png"]];
export default function Categories(){
 return <section className="px-4 sm:px-6 md:px-12 py-8 md:py-12 max-w-7xl mx-auto w-full">
  <div className="bg-white rounded-[32px] md:rounded-[40px] p-5 sm:p-8 md:p-10 shadow-sm">
   <div className="flex justify-between items-center mb-6 md:mb-10 gap-3"><h2 className="text-2xl sm:text-3xl md:text-4xl font-serif">Shop By Category</h2>
   <Link to="/collections" className="text-sm shrink-0 py-2">Browse All →</Link></div>
   <div className="grid grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-6">
    {categories.map(([name,image])=><Link key={name} to="/collections" className="text-center">
     <img src={image} alt={name} className="w-16 h-16 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full object-cover mx-auto shadow-md"/>
     <h3 className="mt-2 sm:mt-4 text-[11px] sm:text-sm font-medium leading-tight">{name}</h3></Link>)}
   </div></div></section>;
}
