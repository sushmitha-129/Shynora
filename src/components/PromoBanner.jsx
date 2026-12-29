export default function PromoBanner() {
  return (
    <section className="px-12 pb-16">

      <div
        className="
        bg-white
        rounded-[40px]
        overflow-hidden
        grid
        md:grid-cols-2
        "
      >

        <div
          className="
          bg-[#2f4f46]
          text-white
          p-12
          flex
          flex-col
          justify-center
          "
        >

          <p className="uppercase text-xs tracking-widest mb-3">
            Shynora Collection
          </p>

          <h2 className="text-5xl font-serif">

            Crafted For Every
            Celebration

          </h2>

          <p className="mt-5 text-gray-200">

            Elegant jewelry and
            curated gift hampers
            designed to make every
            moment memorable.

          </p>

          <button
            className="
            mt-8
            bg-[#e8cfc9]
            text-black
            px-6
            py-3
            rounded-full
            w-fit
            "
          >
            Explore Collection
          </button>

        </div>

        <div>

          <img
            src="/images/banner.png"
            alt="banner"
            className="
            h-full
            w-full
            object-cover
            "
          />

        </div>

      </div>

    </section>
  );
}