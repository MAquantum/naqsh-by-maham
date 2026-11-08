
import {
    ArrowRight,
    Sparkles,
  } from "lucide-react";
  
  export default function Hero() {
    return (
      <section id="home" className="relative bg-[#F5EFE6] overflow-hidden">
        <div className="container-main grid md:grid-cols-2 min-h-[570px] items-center gap-8 py-12 md:py-16">
  
          <div className="relative z-10 text-center md:text-left">
            <p className="eyebrow mb-6">
              THE ART OF GIVING
            </p>
  
            <h1 className="serif text-[48px] sm:text-[62px] lg:text-[72px] leading-[1.08] text-[#514438]">
              Gifts made
              <br />
              with <span className="italic text-[#A68B70]">meaning.</span>
            </h1>
  
            <p className="mt-6 text-sm sm:text-base leading-7 text-[#806D5C] max-w-md mx-auto md:mx-0">
              Thoughtfully crafted, beautifully personalised
              and made to turn little moments into
              everlasting memories.
            </p>
  
            <div className="mt-9 flex flex-wrap justify-center md:justify-start gap-3">
              <a href="#shop" className="primary-button">
                EXPLORE COLLECTION <ArrowRight size={15} />
              </a>
  
              <a href="#custom" className="outline-button">
                CUSTOM ORDERS
              </a>
            </div>
  
            <div className="mt-12 flex justify-center md:justify-start gap-8 text-center">
              <div>
                <p className="serif text-2xl text-[#A68B70]">01</p>
                <p className="text-[9px] tracking-widest mt-1">MADE WITH LOVE</p>
              </div>
  
              <div>
                <p className="serif text-2xl text-[#A68B70]">02</p>
                <p className="text-[9px] tracking-widest mt-1">MADE FOR YOU</p>
              </div>
  
              <div>
                <p className="serif text-2xl text-[#A68B70]">03</p>
                <p className="text-[9px] tracking-widest mt-1">MADE TO LAST</p>
              </div>
            </div>
          </div>
  
          <div className="relative h-[350px] sm:h-[470px] md:h-[500px]">
            <div
              className="absolute inset-0 bg-cover bg-center rounded-t-[48%] rounded-b-[8px]"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=1200')",
              }}
            />
  
            <div className="absolute -bottom-3 -left-3 md:-left-8 bg-white p-5 shadow-lg max-w-[185px]">
              <Sparkles size={19} color="#B99A65" />
  
              <p className="serif text-lg mt-2">
                A little something special
              </p>
  
              <p className="text-[9px] tracking-widest text-[#A68B70] mt-2">
                CURATED WITH CARE
              </p>
            </div>
          </div>
  
        </div>
      </section>
    );
  }
  