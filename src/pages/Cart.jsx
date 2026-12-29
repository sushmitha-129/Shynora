import { useCart } from "../context/CartContext";

export default function Cart() {
  const {
    cartItems,
    increaseQuantity,
    decreaseQuantity,
    removeItem,
  } = useCart();

  const totalItems = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const totalPrice = cartItems.reduce(
    (total, item) =>
      total + item.price * item.quantity,
    0
  );

  return (
    <div className="px-6 md:px-12 py-10 bg-[#faf8f5] min-h-screen">

      <h1 className="text-5xl font-serif mb-10">
        Shopping Cart
      </h1>

      <div className="grid lg:grid-cols-3 gap-10">

        {/* Cart Items */}

        <div className="lg:col-span-2">

          {cartItems.length === 0 ? (

            <div className="bg-white rounded-3xl p-10 text-center shadow">

              <h2 className="text-3xl font-semibold mb-3">
                Your Cart is Empty
              </h2>

              <p className="text-gray-500">
                Add your favourite products.
              </p>

            </div>

          ) : (

            cartItems.map((item) => (

              <div
                key={item.firestoreId}
                className="bg-white rounded-3xl shadow p-6 mb-6 flex gap-6"
              >

                <img
                  src={item.image}
                  alt={item.name}
                  className="w-36 h-36 rounded-2xl object-cover"
                />

                <div className="flex-1">

                  <h2 className="text-2xl font-semibold">
                    {item.name}
                  </h2>

                  <p className="mt-2 text-lg font-medium">
                    ₹{item.price}
                  </p>

                  {/* Quantity */}

                  <div className="flex items-center gap-4 mt-5">

                    <button
                      onClick={() =>
                        decreaseQuantity(item.firestoreId)
                      }
                      className="w-10 h-10 rounded-full bg-gray-200 hover:bg-gray-300 text-xl"
                    >
                      −
                    </button>

                    <span className="text-xl font-semibold">
                      {item.quantity}
                    </span>

                    <button
                      onClick={() =>
                        increaseQuantity(item.firestoreId)
                      }
                      className="w-10 h-10 rounded-full bg-[#2f4f46] text-white hover:bg-[#244039] text-xl"
                    >
                      +
                    </button>

                  </div>

                  <p className="mt-5 font-semibold text-lg">
                    Subtotal :
                    <span className="ml-2">
                      ₹{item.price * item.quantity}
                    </span>
                  </p>

                  <button
                    onClick={() =>
                      removeItem(item.firestoreId)
                    }
                    className="mt-5 text-red-600 hover:text-red-700 font-medium"
                  >
                    🗑 Remove
                  </button>

                </div>

              </div>

            ))

          )}

        </div>

        {/* Order Summary */}

        <div className="bg-white rounded-3xl shadow p-8 h-fit">

          <h2 className="text-3xl font-semibold mb-6">
            Order Summary
          </h2>

          <div className="flex justify-between mb-4">

            <span>Total Items</span>

            <span>{totalItems}</span>

          </div>

          <div className="flex justify-between mb-6">

            <span>Total Price</span>

            <span className="font-semibold">
              ₹{totalPrice}
            </span>

          </div>

          <hr className="mb-6" />

          <button
            className="
            w-full
            py-4
            rounded-full
            bg-[#2f4f46]
            text-white
            hover:bg-[#244039]
            transition
            "
          >
            Proceed To Checkout
          </button>

        </div>

      </div>

    </div>
  );
}