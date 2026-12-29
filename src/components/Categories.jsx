const categories = [
  {
    name: "Earrings",
    image: "/images/earrings.png",
  },
  {
    name: "Bracelets",
    image: "/images/bracelets.png",
  },
  {
    name: "Chains",
    image: "/images/chain.png",
  },
  {
    name: "Rings",
    image: "/images/rings.png",
  },
  {
    name: "Combo Jewelry",
    image: "/images/combo_jewellry.png",
  },
  {
    name: "Birthday Gifts",
    image: "/images/birthday.png",
  },
  {
    name: "Anniversary Gifts",
    image: "/images/anniversary.png",
  },
  {
    name: "Bouquets",
    image: "/images/bouquet.png",
  },
];

export default function Categories() {
  return (
    <section className="px-12 py-16">

      <div className="bg-white rounded-[40px] p-10 shadow-sm">

        <div className="flex justify-between items-center mb-10">

          <h2 className="text-4xl font-serif">
            Shop By Category
          </h2>

          <button className="text-sm">
            Browse All →
          </button>

        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-8">

          {categories.map((category, index) => (

            <div
              key={index}
              className="text-center cursor-pointer"
            >

              <img
                src={category.image}
                alt={category.name}
                className="
                w-28
                h-28
                rounded-full
                object-cover
                mx-auto
                shadow-md
                "
              />

              <h3 className="mt-4 text-sm font-medium">
                {category.name}
              </h3>

            </div>

          ))}

        </div>

      </div>

    </section>
  );
}