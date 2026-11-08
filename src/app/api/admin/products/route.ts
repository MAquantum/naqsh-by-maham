
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getAdminFromRequest } from "@/lib/admin-auth";

const productSchema = z.object({
  name: z.string().trim().min(2).max(150),
  slug: z.string().trim().min(2).max(180)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().min(10).max(5000),
  price: z.coerce.number().positive().max(10000000),
  categoryId: z.string().cuid(),
  image: z.string().trim().url().max(2000),
  label: z.string().trim().max(50).default("NEW"),
  inStock: z.boolean().default(true),
  features: z.array(z.string().trim().min(1).max(300)).max(30),
  customisation: z.array(z.unknown()).max(30).optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export async function GET(request: NextRequest) {
  try {
    const admin = await getAdminFromRequest(request);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const products = await prisma.product.findMany({
      orderBy: [
        { sortOrder: "asc" },
        { createdAt: "desc" },
      ],
    });

    return NextResponse.json({
      success: true,
      total: products.length,
      products: products.map((product) => ({
        ...product,
        price: Number(product.price),
      })),
    });
  } catch (error) {
    console.error("Admin products GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to retrieve products." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await getAdminFromRequest(request);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const body: unknown = await request.json();
    const validation = productSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check the product details.",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const data = validation.data;
    const selectedCategory = await prisma.category.findFirst({
        where: {
          id: data.categoryId,
          isActive: true,
        },
      });
      
      if (!selectedCategory) {
        return NextResponse.json(
          {
            success: false,
            message: "Please select a valid active category.",
          },
          { status: 400 }
        );
      }

    const product = await prisma.product.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        price: data.price,
        category: selectedCategory.name,
categoryId: selectedCategory.id,
        image: data.image,
        label: data.label,
        inStock: data.inStock,
        features: data.features,
        customisation:
          data.customisation === undefined
            ? Prisma.JsonNull
            : (data.customisation as Prisma.InputJsonValue),
        isActive: data.isActive,
        sortOrder: data.sortOrder,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Product created successfully.",
        product: {
          ...product,
          price: Number(product.price),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A product with this slug already exists.",
        },
        { status: 409 }
      );
    }

    console.error("Admin products POST error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to create product." },
      { status: 500 }
    );
  }
}
