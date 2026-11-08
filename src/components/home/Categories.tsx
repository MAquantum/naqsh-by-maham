
import { categories } from "@/data/homepage";
import SectionHeading from "./SectionHeading";

export default function Categories() {
  return (
    <section id="collections" className="section-padding bg-white">
      <div className="container-main">

        <SectionHeading
          eyebrow="FIND SOMETHING SPECIAL"
          title="Explore our collections"
          subtitle="A thoughtful creation for every kind of moment."
        />

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((category) => (
            <a
              href="#shop"
              key={category.name}
              className="group text-center"
            >
              <div className="aspect-[4/5] overflow-hidden bg-[#F5EFE6]">
                <div
                  className="w-full h-full bg-cover bg-center image-hover"
                  style={{
                    backgroundImage: `url('${category.image}')`,
                  }}
                />
              </div>

              <h3 className="serif text-base sm:text-lg mt-4">
                {category.name}
              </h3>

              <p className="text-[10px] text-[#A68B70] mt-1">
                {category.description}
              </p>
            </a>
          ))}
        </div>

      </div>
    </section>
  );
}
