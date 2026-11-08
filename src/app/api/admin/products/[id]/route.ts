
import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@/generated/prisma/client";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { getAdminFromRequest } from "@/lib/admin-auth";

const updateProductSchema = z.object({
  name: z.string().trim().min(2).max(150).optional(),
  slug: z.string().trim().min(2).max(180)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  description: z.string().trim().min(10).max(5000).optional(),
  price: z.coerce.number().positive().max(10000000).optional(),
  categoryId: z.string().cuid().optional(),
  image: z.string().trim().url().max(2000).optional(),
  label: z.string().trim().max(50).optional(),
  inStock: z.boolean().optional(),
  features: z.array(z.string().trim().min(1).max(300)).max(30).optional(),
  customisation: z.union([
    z.array(z.unknown()).max(30),
    z.null(),
  ]).optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  "Provide at least one field to update."
);

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const admin = await getAdminFromRequest(request);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body: unknown = await request.json();
    const validation = updateProductSchema.safeParse(body);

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
    const updateData: Prisma.ProductUpdateInput = {};

    if (data.name !== undefined) updateData.name = data.name;
    if (data.slug !== undefined) updateData.slug = data.slug;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.price !== undefined) updateData.price = data.price;
    if (data.categoryId !== undefined) {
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
      
        updateData.category = selectedCategory.name;
        updateData.categoryRef = {
          connect: { id: selectedCategory.id },
        };
      }
    if (data.image !== undefined) updateData.image = data.image;
    if (data.label !== undefined) updateData.label = data.label;
    if (data.inStock !== undefined) updateData.inStock = data.inStock;
    if (data.features !== undefined) updateData.features = data.features;
    if (data.isActive !== undefined) updateData.isActive = data.isActive;
    if (data.sortOrder !== undefined) updateData.sortOrder = data.sortOrder;

    if (data.customisation !== undefined) {
      updateData.customisation =
        data.customisation === null
          ? Prisma.JsonNull
          : (data.customisation as Prisma.InputJsonValue);
    }

    const product = await prisma.product.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: "Product updated successfully.",
      product: {
        ...product,
        price: Number(product.price),
      },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { success: false, message: "This product slug is already in use." },
        { status: 409 }
      );
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    console.error("Admin product PATCH error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const admin = await getAdminFromRequest(request);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id } = await params;

    const product = await prisma.product.update({
      where: { id },
      data: { isActive: false },
      select: {
        id: true,
        name: true,
        isActive: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Product archived successfully.",
      product,
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    console.error("Admin product DELETE error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to archive product." },
      { status: 500 }
    );
  }
}
