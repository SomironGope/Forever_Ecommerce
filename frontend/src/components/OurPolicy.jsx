
import { assets } from "../assets/products";

const policies = [
  {
    icon: assets.exchange,
    title: "Easy Exchange Policy",
    description: "Hassle-free exchanges to make your shopping experience easier.",
  },
  {
    icon: assets.quantity,
    title: "7-Day Return Policy",
    description: "Shop with confidence with our simple 7-day return policy.",
  },
  {
    icon: assets.support,
    title: "Dedicated Customer Support",
    description: "Our support team is here to help whenever you need us.",
  },
  {
    icon: assets.secure,
    title: "Secure Online Payments",
    description: "Your transactions are protected with secure payment processing.",
  },
];

function OurPolicy() {
  return (
    <section className="py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">
            Shopping with confidence
          </p>

          <h2 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Why Shop With Us?
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-500 sm:text-base">
            We are committed to providing a smooth, secure, and reliable
            shopping experience.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {policies.map((policy, index) => (
            <div
              key={index}
              className="group flex min-h-55 flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white px-6 py-8 text-center transition-all duration-300 hover:-translate-y-1 hover:border-gray-300 hover:shadow-lg"
            >
              <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-gray-50 transition-colors duration-300 group-hover:bg-gray-100">
                <img
                  className="h-9 w-9 object-contain"
                  src={policy.icon}
                  alt=""
                  loading="lazy"
                />
              </div>

              <h3 className="text-base font-semibold text-gray-900">
                {policy.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                {policy.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default OurPolicy;