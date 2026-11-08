
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import prisma from "@/lib/prisma";
import { connection } from "next/server";

async function ShopCollections() {
  await connection();

  const shopCollections = await prisma.category.findMany({
    where: {
      isActive: true,
    },
    orderBy: [
      { sortOrder: "asc" },
      { createdAt: "desc" },
    ],
  });

  return (
    <section className="section-padding">
      <div className="container-main">
        <div className="flex justify-between items-end mb-8">
          <div>
            <p className="eyebrow mb-2">
              FIND YOUR SOMETHING SPECIAL
            </p>
            <h2 className="serif text-2xl sm:text-3xl text-[#514438]">
              Shop by collection
            </h2>
          </div>

          <p className="hidden sm:block text-xs text-[#A68B70]">
            {shopCollections.length} Collections
          </p>
        </div>

        {shopCollections.length === 0 ? (
          <div className="text-center py-16">
            <p className="serif text-2xl text-[#514438]">
              New collections coming soon
            </p>
            <p className="text-sm text-[#887665] mt-3">
              We're preparing something special for you.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-7">
            {shopCollections.map((collection) => (
              <Link
                href={`/shop/${collection.slug}`}
                key={collection.id}
                className="group"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-[#E8D9C8]">
                  <div
                    className="absolute inset-0 bg-cover bg-center image-hover"
                    style={{
                      backgroundImage: `url('${collection.image}')`,
                    }}
                  />
                  <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition" />
                  <span className="absolute bottom-4 left-4 text-white text-[10px] tracking-[2px]">
                    EXPLORE COLLECTION
                  </span>
                </div>

                <div className="flex justify-between items-start gap-2 mt-4">
                  <div>
                    <h3 className="serif text-base sm:text-xl text-[#514438]">
                      {collection.name}
                    </h3>
                    <p className="text-[10px] sm:text-xs text-[#887665] mt-2 leading-5">
                      {collection.description}
                    </p>
                  </div>

                  <ArrowRight
                    size={18}
                    className="mt-1 text-[#A68B70] group-hover:translate-x-1 transition-transform"
                  />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default function ShopPage() {
  return (
    <main className="min-h-screen bg-[#FDFBF8]">
      {/* Page heading */}
      <section className="bg-[#F5EFE6] py-16 sm:py-20">
        <div className="container-main text-center">
          <p className="eyebrow mb-4">
            THE WORLD OF NAQSH
          </p>

          <h1 className="serif text-4xl sm:text-6xl text-[#514438]">
            Explore our collections
          </h1>

          <p className="text-sm sm:text-base text-[#806D5C] mt-5 max-w-xl mx-auto leading-7">
            Discover thoughtfully handcrafted pieces,
            meaningful gifts and beautiful creations
            made to make every moment special.
          </p>
        </div>
      </section>

      {/* Database-driven collections */}
      <Suspense
        fallback={
          <section className="section-padding">
            <div className="container-main text-center py-16">
              <p className="text-sm text-[#806D5C]">
                Loading our collections...
              </p>
            </div>
          </section>
        }
      >
        <ShopCollections />
      </Suspense>
    </main>
  );
}
