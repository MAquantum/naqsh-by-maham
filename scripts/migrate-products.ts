
import "dotenv/config";
import prisma from "../src/lib/prisma";
import { products } from "../src/data/homepage";

async function main() {
  console.log("Starting product migration...");

  for (const [index, product] of products.entries()) {
    const price = Number(
      product.price.replace(/[₹,\s]/g, "")
    );

    if (!Number.isFinite(price) || price <= 0) {
      throw new Error(`Invalid price for product: ${product.name}`);
    }

    const data = {
      name: product.name,
      slug: product.slug,
      description: product.description,
      price,
      category: product.category,
      image: product.image,
      label: product.label,
      inStock: product.inStock,
      features: product.features,
      customisation: JSON.parse(
        JSON.stringify(product.customisation)
      ),
      isActive: true,
      sortOrder: index,
    };

    await prisma.product.upsert({
      where: {
        slug: product.slug,
      },
      update: data,
      create: data,
    });

    console.log(`Migrated: ${product.name}`);
  }

  console.log(`\nSuccessfully migrated ${products.length} products.`);
}

main()
  .catch((error) => {
    console.error("Product migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
