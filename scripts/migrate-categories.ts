
import "dotenv/config";

import prisma from "../src/lib/prisma";
import { shopCollections } from "../src/data/homepage";

async function main() {
  console.log("Starting category migration...");

  // 1. Create or update all six shop categories.
  const categories = new Map<string, string>();

  for (const [index, category] of shopCollections.entries()) {
    const savedCategory = await prisma.category.upsert({
      where: {
        slug: category.slug,
      },
      update: {
        name: category.name,
        description: category.description,
        image: category.image,
        isActive: true,
        sortOrder: index,
      },
      create: {
        name: category.name,
        slug: category.slug,
        description: category.description,
        image: category.image,
        isActive: true,
        sortOrder: index,
      },
    });

    categories.set(category.slug, savedCategory.id);

    console.log(`Migrated category: ${category.name}`);
  }

  // 2. Connect existing products to their corresponding categories.
  const categoryMapping: Record<string, string> = {
    "RESIN ART": "resin-art",
    "QURAN SETS": "quran-islamic-gifts",
    "CALLIGRAPHY": "paintings-calligraphy",
    "CUSTOMISED GIFTS": "customised-gifts",
  };

  for (const [oldCategory, categorySlug] of Object.entries(categoryMapping)) {
    const categoryId = categories.get(categorySlug);

    if (!categoryId) {
      throw new Error(`Category not found: ${categorySlug}`);
    }

    const result = await prisma.product.updateMany({
      where: {
        category: oldCategory,
      },
      data: {
        categoryId,
      },
    });

    console.log(
      `Linked ${result.count} products to ${categorySlug}`
    );
  }

  console.log("\nCategory migration completed successfully.");
}

main()
  .catch((error) => {
    console.error("Category migration failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
