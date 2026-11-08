
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { z } from "zod";
import prisma from "@/lib/prisma";

const addressSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(/^\+?[0-9]{10,15}$/),
  addressLine1: z.string().trim().min(5).max(200),
  addressLine2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().regex(/^[0-9]{6}$/),
  country: z.string().trim().default("India"),
  isDefault: z.boolean().default(false),
});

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

// Get saved addresses
export async function GET(request: NextRequest) {
  try {
    const customerId = await getCustomerId(request);

    if (!customerId) {
      return NextResponse.json(
        { success: false, message: "Please log in." },
        { status: 401 }
      );
    }

    const addresses = await prisma.address.findMany({
      where: { customerId },
      orderBy: [
        { isDefault: "desc" },
        { createdAt: "desc" },
      ],
    });

    return NextResponse.json({
      success: true,
      addresses,
    });
  } catch (error) {
    console.error("Address retrieval error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to load addresses." },
      { status: 500 }
    );
  }
}

// Add a new address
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
    const validation = addressSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please check your address details.",
        },
        { status: 400 }
      );
    }

    const data = validation.data;

    const address = await prisma.$transaction(
      async (tx) => {
        if (data.isDefault) {
          await tx.address.updateMany({
            where: { customerId },
            data: { isDefault: false },
          });
        }

        const existingCount = await tx.address.count({
          where: { customerId },
        });

        return tx.address.create({
          data: {
            ...data,
            isDefault: data.isDefault || existingCount === 0,
            customerId,
          },
        });
      },
      {
        maxWait: 10000,
        timeout: 15000,
      }
    );

    return NextResponse.json(
      { success: true, address },
      { status: 201 }
    );
  } catch (error) {
    console.error("Address creation error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to save address." },
      { status: 500 }
    );
  }
}
