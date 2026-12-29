import { Link } from "react-router-dom";

export default function Hero() {
  return (
    <section className="px-12 py-10">

      <div className="grid md:grid-cols-2 items-center gap-10">

        <div>

          <p className="uppercase tracking-widest text-xs mb-3">
            New Collection
          </p>

          <h1 className="text-6xl font-serif leading-tight">

            Gift Beautifully.
            <br />
            Celebrate Effortlessly.

          </h1>

          <p className="mt-6 text-gray-600 text-lg">

            Thoughtfully curated jewelry,
            gift hampers and bouquets
            for every special occasion.

          </p>

          <Link
            to="/collections"
            className="
            inline-block
            mt-8
            bg-[#2f4f46]
            text-white
            px-8
            py-4
            rounded-full
            "
          >
            Shop Now
          </Link>

        </div>

        <div className="flex justify-center">

          <img
            src="/images/hero-girl.png"
            alt="hero"
            className="
            w-full
            max-w-[650px]
            object-contain
            "
          />

        </div>

      </div>

    </section>
  );
}