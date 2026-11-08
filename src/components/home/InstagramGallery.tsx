
import { Camera } from "lucide-react";
import { gallery } from "@/data/homepage";
import SectionHeading from "./SectionHeading";

export default function InstagramGallery() {
  return (
    <section className="py-16 bg-[#F5EFE6]">
      <div className="container-main">
        <SectionHeading
          eyebrow="FOLLOW OUR JOURNEY"
          title="A glimpse of Naqsh"
          subtitle="Little moments, beautiful creations."
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {gallery.map((image) => (
            <a
              href="#contact"
              key={image}
              className="aspect-square overflow-hidden bg-[#E8D9C8]"
            >
              <div
                className="w-full h-full bg-cover bg-center image-hover"
                style={{ backgroundImage: `url('${image}')` }}
              />
            </a>
          ))}
        </div>

        <div className="text-center mt-8">
          <a
            href="https://www.instagram.com/artistic_ash7"
            className="inline-flex items-center gap-2 text-xs tracking-widest"
          >
            <Camera size={16} /> FOLLOW NAQSH ON INSTAGRAM
          </a>
        </div>
      </div>
    </section>
  );
}
