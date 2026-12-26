const items = [
  {
    title: "100% authentic",
    body: "Genuine fragrances, sourced with care.",
    icon: <path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3zm-3 9l2 2 4-4" />,
  },
  {
    title: "Nationwide delivery",
    body: "Across Lagos and to every state.",
    icon: <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />,
  },
  {
    title: "Easy payment",
    body: "Pay by bank transfer, confirmed by us.",
    icon: <path d="M6 10V8a6 6 0 1 1 12 0v2M5 10h14v11H5zM12 14v3" />,
  },
  {
    title: "WhatsApp support",
    body: "Real help choosing your scent.",
    icon: <path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z" />,
  },
  {
    title: "Easy returns",
    body: "Something wrong? We'll make it right.",
    icon: <path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4" />,
  },
];

export default function TrustBar() {
  return (
    <section className="border-t border-gold/20 bg-ivory px-4 py-14 sm:px-6">
      <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-5">
        {items.map((item, i) => (
          <li key={item.title} className={`text-center ${i === items.length - 1 ? "col-span-2 md:col-span-1" : ""}`}>
            <svg
              viewBox="0 0 24 24"
              className="mx-auto h-8 w-8 fill-none stroke-gold-dark stroke-[1.4]"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {item.icon}
            </svg>
            <h3 className="mt-3 font-display text-lg text-plum">{item.title}</h3>
            <p className="mt-1 text-sm text-neutral-600">{item.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}