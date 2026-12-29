import {
  FiTruck,
  FiShield,
  FiGift
} from "react-icons/fi";

export default function Features() {

  const features = [
    {
      icon: <FiTruck />,
      title: "Free Delivery",
      desc: "Orders Above ₹999"
    },
    {
      icon: <FiShield />,
      title: "Secure Payment",
      desc: "100% Protected"
    },
    {
      icon: <FiGift />,
      title: "Premium Packaging",
      desc: "Ready To Gift"
    }
  ];

  return (
    <section className="px-12 py-8">

      <div className="flex justify-center gap-20">

        {features.map((item,index)=>(

          <div key={index} className="text-center">

            <div className="text-3xl flex justify-center mb-2">
              {item.icon}
            </div>

            <h3 className="font-semibold">
              {item.title}
            </h3>

            <p className="text-sm text-gray-500">
              {item.desc}
            </p>

          </div>

        ))}

      </div>

    </section>
  );
}