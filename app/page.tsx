import Hero from "@/components/Hero";
import BrandStory from "@/components/home/BrandStory";
import FeaturedFragrances from "@/components/home/FeaturedFragrances";
import HowToOrder from "@/components/home/HowToOrder";
import Testimonials from "@/components/home/Testimonials";

export const revalidate = 60; // refresh products and reviews every minute

export default function Home() {
  return (
    <main>
      <Hero />
      <BrandStory />
      <FeaturedFragrances />
      <HowToOrder />
      <Testimonials />
    </main>
  );
}