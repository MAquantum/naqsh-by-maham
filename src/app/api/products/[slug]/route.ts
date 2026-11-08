
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const product = await prisma.product.findFirst({
      where: {
        slug,
        isActive: true,
      },
    });

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      product: {
        ...product,
        price: Number(product.price),
        customisation: product.customisation,
      },
    });
  } catch (error) {
    console.error("Public product API error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load product." },
      { status: 500 }
    );
  }
}
