
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { z } from "zod";
import prisma from "@/lib/prisma";



const addressSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  phone: z.string().trim().regex(/^\+?[0-9]{10,15}$/).optional(),
  addressLine1: z.string().trim().min(5).max(200).optional(),
  addressLine2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(2).max(100).optional(),
  state: z.string().trim().min(2).max(100).optional(),
  postalCode: z.string().trim().min(4).max(12).optional(),
  country: z.string().trim().min(2).max(100).optional(),
  isDefault: z.boolean().optional(),
}).refine((data) => Object.keys(data).length > 0, {
  message: "Provide at least one field to update.",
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

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const customerId = await getCustomerId(request);

    if (!customerId) {
      return NextResponse.json(
        { success: false, message: "Please log in." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body: unknown = await request.json();
    const validation = addressSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Please check the address details." },
        { status: 400 }
      );
    }

    const existingAddress = await prisma.address.findFirst({
      where: { id, customerId },
    });

    if (!existingAddress) {
      return NextResponse.json(
        { success: false, message: "Address not found." },
        { status: 404 }
      );
    }

    const updatedAddress = await prisma.$transaction(async (tx) => {
      if (validation.data.isDefault === true) {
        await tx.address.updateMany({
          where: { customerId, NOT: { id } },
          data: { isDefault: false },
        });
      }

      return tx.address.update({
        where: { id },
        data: validation.data,
      });
    });

    return NextResponse.json({
      success: true,
      message: "Address updated successfully.",
      address: updatedAddress,
    });
  } catch (error) {
    console.error("Address update error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update address." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const customerId = await getCustomerId(request);

    if (!customerId) {
      return NextResponse.json(
        { success: false, message: "Please log in." },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const existingAddress = await prisma.address.findFirst({
      where: { id, customerId },
    });

    if (!existingAddress) {
      return NextResponse.json(
        { success: false, message: "Address not found." },
        { status: 404 }
      );
    }

    await prisma.$transaction(async (tx) => {
      await tx.address.delete({
        where: { id },
      });

      if (existingAddress.isDefault) {
        const nextAddress = await tx.address.findFirst({
          where: { customerId },
          orderBy: { createdAt: "asc" },
        });

        if (nextAddress) {
          await tx.address.update({
            where: { id: nextAddress.id },
            data: { isDefault: true },
          });
        }
      }
    });

    return NextResponse.json({
      success: true,
      message: "Address deleted successfully.",
    });
  } catch (error) {
    console.error("Address deletion error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete address." },
      { status: 500 }
    );
  }
}
