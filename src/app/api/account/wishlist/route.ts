
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { products } from "@/data/homepage";



async function getCustomerId(request: NextRequest) {
  const token = request.cookies.get("naqsh-session")?.value;
  const jwtSecret = process.env.JWT_SECRET;

  if (!token || !jwtSecret) return null;

  try {
    const secret = new TextEncoder().encode(jwtSecret);
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
    });

    return payload.sub ?? null;
  } catch {
    return null;
  }
}

const wishlistSchema = z.object({
  productSlug: z.string().trim().min(1).max(150),
});

export async function GET(request: NextRequest) {
  try {
    const customerId = await getCustomerId(request);

    if (!customerId) {
      return NextResponse.json(
        { success: false, message: "Please log in." },
        { status: 401 }
      );
    }

    const items = await prisma.wishlistItem.findMany({
      where: { customerId },
      orderBy: { createdAt: "desc" },
    });

    const wishlist = items
      .map((item) => ({
        ...item,
        product: products.find(
          (product) => product.slug === item.productSlug
        ) ?? null,
      }))
      .filter((item) => item.product !== null);

    return NextResponse.json({ success: true, wishlist });
  } catch (error) {
    console.error("Wishlist retrieval error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load wishlist." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const customerId = await getCustomerId(request);

    if (!customerId) {
      return NextResponse.json(
        { success: false, message: "Please log in." },
        { status: 401 }
      );
    }

    const body: unknown = await request.json();
    const validation = wishlistSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Invalid product." },
        { status: 400 }
      );
    }

    const { productSlug } = validation.data;

    const productExists = products.some(
      (product) => product.slug === productSlug
    );

    if (!productExists) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    const item = await prisma.wishlistItem.upsert({
      where: {
        customerId_productSlug: {
          customerId,
          productSlug,
        },
      },
      update: {},
      create: {
        customerId,
        productSlug,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Product added to wishlist.",
      item,
    });
  } catch (error) {
    console.error("Wishlist addition error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to add product." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const customerId = await getCustomerId(request);

    if (!customerId) {
      return NextResponse.json(
        { success: false, message: "Please log in." },
        { status: 401 }
      );
    }

    const body: unknown = await request.json();
    const validation = wishlistSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Invalid product." },
        { status: 400 }
      );
    }

    const { productSlug } = validation.data;

    await prisma.wishlistItem.deleteMany({
      where: {
        customerId,
        productSlug,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Product removed from wishlist.",
    });
  } catch (error) {
    console.error("Wishlist deletion error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to remove product." },
      { status: 500 }
    );
  }
}
