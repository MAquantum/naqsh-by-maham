
import { ArrowRight, Gift } from "lucide-react";

export default function CustomGifting() {
  return (
    <section id="custom" className="section-padding bg-[#514438] text-white">
      <div className="container-main grid md:grid-cols-2 gap-10 items-center">
        <div
          className="h-[330px] sm:h-[430px] bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1513201099705-a9746e1e201f?w=1000')",
          }}
        />

        <div className="md:pl-8 text-center md:text-left">
          <Gift size={27} color="#B99A65" className="mx-auto md:mx-0" />

          <p className="text-[#B99A65] text-[10px] tracking-[3px] mt-6">
            YOUR THOUGHTS, OUR CRAFT
          </p>

          <h2 className="serif text-4xl sm:text-5xl leading-tight mt-4">
            Made just
            <br />
            <span className="italic text-[#D9C2A7]">
              for you.
            </span>
          </h2>

          <p className="text-sm leading-7 text-[#E8D9C8] mt-6 max-w-md mx-auto md:mx-0">
            Have a special idea in mind? A name, a memory,
            a favourite colour or a design you've always
            imagined. Tell us your vision and let us create
            something uniquely yours.
          </p>

          <a
            href="#contact"
            className="inline-flex items-center gap-3 border border-[#B99A65] text-white px-7 py-4 mt-9 text-[10px] tracking-[2px] hover:bg-[#B99A65] transition"
          >
            CREATE YOUR OWN GIFT <ArrowRight size={15} />
          </a>
        </div>
      </div>
    </section>
  );
}
