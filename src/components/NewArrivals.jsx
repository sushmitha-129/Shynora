import { useNavigate } from "react-router-dom";

const products = [
  {
    id: 1,
    name: "Rose Gold Bracelet",
    price: 399,
    image: "/images/product1.jpg",
  },
  {
    id: 2,
    name: "Pearl Earrings",
    price: 299,
    image: "/images/product2.jpg",
  },
  {
    id: 3,
    name: "Luxury Gift Box",
    price: 1499,
    image: "/images/product3.jpg",
  },
  {
    id: 4,
    name: "Birthday Hamper",
    price: 999,
    image: "/images/product4.jpg",
  },
];

export default function NewArrivals() {

  const navigate = useNavigate();

  const handleAddToCart = () => {

    const isLoggedIn = false;

    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    navigate("/cart");
  };

  return (
    <section className="px-12 py-10">

      <div className="flex justify-between mb-8">

        <h2 className="text-4xl font-serif">
          New Arrivals
        </h2>

        <button
          onClick={() => navigate("/collections")}
        >
          View All →
        </button>

      </div>

      <div className="grid md:grid-cols-4 gap-6">

        {products.map((product) => (

          <div
            key={product.id}
            onClick={() =>
              navigate(`/product/${product.id}`)
            }
            className="
            bg-white
            rounded-3xl
            overflow-hidden
            cursor-pointer
            hover:shadow-lg
            transition
            "
          >

            <img
              src={product.image}
              alt={product.name}
              className="
              h-72
              w-full
              object-cover
              "
            />

            <div className="p-4">

              <h3 className="font-medium">
                {product.name}
              </h3>

              <p className="font-semibold mt-2">
                ₹{product.price}
              </p>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleAddToCart();
                }}
                className="
                mt-4
                w-full
                bg-[#2f4f46]
                text-white
                py-3
                rounded-full
                "
              >
                Add To Cart
              </button>

            </div>

          </div>

        ))}

      </div>

    </section>
  );
}