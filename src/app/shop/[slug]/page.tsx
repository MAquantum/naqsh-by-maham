
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import prisma from "@/lib/prisma";

async function CollectionContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const collection = await prisma.category.findFirst({
    where: {
      slug,
      isActive: true,
    },
    include: {
      products: {
        where: {
          isActive: true,
        },
        orderBy: [
          { sortOrder: "asc" },
          { createdAt: "desc" },
        ],
      },
    },
  });

  if (!collection) {
    notFound();
  }

  const collectionProducts = collection.products;

  return (
    <>
      {/* Collection banner */}
      <section className="bg-[#F5EFE6] py-14 sm:py-20">
        <div className="container-main">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-xs tracking-widest text-[#806D5C] mb-8 hover:text-[#A68B70]"
          >
            <ArrowLeft size={15} />
            ALL COLLECTIONS
          </Link>

          <div className="text-center">
            <p className="eyebrow mb-4">
              THE NAQSH COLLECTION
            </p>

            <h1 className="serif text-4xl sm:text-6xl text-[#514438]">
              {collection.name}
            </h1>

            <p className="text-sm text-[#806D5C] mt-5">
              {collection.description}
            </p>
          </div>
        </div>
      </section>

      {/* Products */}
      <section className="section-padding">
        <div className="container-main">
          <div className="flex justify-between items-center mb-8">
            <p className="text-xs text-[#806D5C]">
              {collectionProducts.length} Products
            </p>

            <Link
              href="/shop"
              className="text-xs text-[#A68B70] flex items-center gap-2"
            >
              Explore other collections
              <ArrowRight size={14} />
            </Link>
          </div>

          {collectionProducts.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-6">
              {collectionProducts.map((product) => (
                <article key={product.id} className="group">
                  <div className="relative aspect-[4/5] overflow-hidden bg-[#E8D9C8]">
                    <div
                      className="absolute inset-0 bg-cover bg-center image-hover"
                      style={{
                        backgroundImage: `url('${product.image}')`,
                      }}
                    />

                    <span className="absolute top-2 left-2 bg-white/90 px-2 py-1 text-[8px] tracking-wider">
                      {product.label}
                    </span>
                  </div>

                  <p className="text-[9px] tracking-widest text-[#A68B70] mt-4">
                    {collection.name}
                  </p>

                  <h2 className="serif text-sm sm:text-base mt-1">
                    {product.name}
                  </h2>

                  <p className="text-sm font-semibold mt-2">
                    ₹{Number(product.price).toLocaleString("en-IN")}
                  </p>

                  <Link
                    href={`/product/${product.slug}`}
                    className="mt-3 w-full border border-[#A68B70] py-2 text-[9px] tracking-widest hover:bg-[#514438] hover:text-white transition flex items-center justify-center"
                  >
                    VIEW PRODUCT
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="text-center py-20">
              <h2 className="serif text-2xl text-[#514438]">
                Something beautiful is coming.
              </h2>

              <p className="text-sm text-[#806D5C] mt-3">
                We're preparing this collection. Stay tuned!
              </p>

              <Link
                href="/shop"
                className="primary-button inline-flex mt-8"
              >
                EXPLORE OTHER COLLECTIONS
                <ArrowRight size={15} />
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default function CollectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <main className="min-h-screen bg-[#FDFBF8]">
      <Suspense
        fallback={
          <section className="section-padding">
            <div className="container-main text-center py-20">
              <p className="text-sm text-[#806D5C]">
                Loading this beautiful collection...
              </p>
            </div>
          </section>
        }
      >
        <CollectionContent params={params} />
      </Suspense>
    </main>
  );
}
