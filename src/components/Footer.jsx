export default function Footer() {
  return (
    <footer className="px-12 py-10">

      <div
        className="
        grid
        md:grid-cols-4
        gap-8
        text-center
        "
      >

        <div>
          <h3 className="font-semibold">
            Premium Quality
          </h3>

          <p>Handpicked Products</p>
        </div>

        <div>
          <h3 className="font-semibold">
            Customer Support
          </h3>

          <p>Always Here To Help</p>
        </div>

        <div>
          <h3 className="font-semibold">
            Loved By Customers
          </h3>

          <p>Trusted Gift Store</p>
        </div>

        <div>
          <h3 className="font-semibold">
            Unique Collections
          </h3>

          <p>Made For Every Occasion</p>
        </div>

      </div>
    </footer>
  );
}