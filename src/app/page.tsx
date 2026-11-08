

import Hero from "@/components/home/Hero";
import Categories from "@/components/home/Categories";
import Products from "@/components/home/Products";
import CustomGifting from "@/components/home/CustomGifting";
import About from "@/components/home/About";
import InstagramGallery from "@/components/home/InstagramGallery";

export default function Home() {
  return (
    <main>
      
      <Hero />
      <Categories />
      <Products />
      <CustomGifting />
      <About />
      <InstagramGallery />
      
    </main>
  );
}
