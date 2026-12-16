import Hero from "@/components/Hero";
import NewAndBestsellers from "@/components/home/NewAndBestsellers";
import Spotlight from "@/components/home/Spotlight";
import ShopByCategory from "@/components/home/ShopByCategory";
import BrandStory from "@/components/home/BrandStory";
import HowToOrder from "@/components/home/HowToOrder";
import Testimonials from "@/components/home/Testimonials";
import TrustBar from "@/components/home/TrustBar";

export const revalidate = 60; // refresh products and reviews every minute

export default function Home() {
  return (
    <main>
      <Hero />
      <NewAndBestsellers />
      <Spotlight />
      <ShopByCategory />
      <BrandStory />
      <HowToOrder />
      <Testimonials />
      <TrustBar />
    </main>
  );
}