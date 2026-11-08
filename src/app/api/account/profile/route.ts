
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { z } from "zod";
import prisma from "@/lib/prisma";



const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(254).transform((v) => v.toLowerCase()),
  phone: z.string().trim().regex(/^\+?[0-9]{10,15}$/),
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

export async function GET(request: NextRequest) {
  const customerId = await getCustomerId(request);

  if (!customerId) {
    return NextResponse.json(
      { success: false, message: "Please log in." },
      { status: 401 }
    );
  }

  const customer = await prisma.customer.findUnique({
    where: { id: customerId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      createdAt: true,
    },
  });

  if (!customer) {
    return NextResponse.json(
      { success: false, message: "Account not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, customer });
}

export async function PATCH(request: NextRequest) {
  try {
    const customerId = await getCustomerId(request);

    if (!customerId) {
      return NextResponse.json(
        { success: false, message: "Please log in." },
        { status: 401 }
      );
    }

    const body: unknown = await request.json();
    const validation = profileSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Please check your profile details." },
        { status: 400 }
      );
    }

    const customer = await prisma.customer.update({
      where: { id: customerId },
      data: validation.data,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
      },
    });

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully.",
      customer,
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { success: false, message: "Email or mobile number already exists." },
        { status: 409 }
      );
    }

    console.error("Profile update error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update profile." },
      { status: 500 }
    );
  }
}
