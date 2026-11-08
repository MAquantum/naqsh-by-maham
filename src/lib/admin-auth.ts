
import { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import prisma from "@/lib/prisma";

export async function getAdminFromRequest(request: NextRequest) {
  try {
    const token = request.cookies.get("naqsh-admin-session")?.value;

    if (!token) {
      return null;
    }

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new Error("JWT_SECRET is not configured.");
    }

    const secret = new TextEncoder().encode(jwtSecret);

    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
    });

    if (
      payload.role !== "admin" ||
      typeof payload.sub !== "string"
    ) {
      return null;
    }

    const admin = await prisma.admin.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
      },
    });

    if (!admin || !admin.isActive) {
      return null;
    }

    return admin;
  } catch {
    return null;
  }
}
