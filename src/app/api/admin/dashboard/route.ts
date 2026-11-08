
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminFromRequest } from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  try {
    // Verify administrator access
    const admin = await getAdminFromRequest(request);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    // Fetch dashboard statistics from Neon
    const [
      totalOrders,
      totalProducts,
      totalCustomers,
      verifiedPayments,
      pendingPayments,
      pendingOrders,
    ] = await Promise.all([
      prisma.order.count(),

      prisma.product.count({
        where: { isActive: true },
      }),

      prisma.customer.count(),

      prisma.payment.aggregate({
        where: { status: "VERIFIED" },
        _sum: { amount: true },
      }),

      prisma.payment.count({
        where: {
          status: {
            in: ["PENDING", "SUBMITTED"],
          },
        },
      }),

      prisma.order.count({
        where: { status: "PENDING" },
      }),
    ]);

    return NextResponse.json({
      success: true,
      statistics: {
        totalOrders,
        totalProducts,
        totalCustomers,
        totalRevenue: Number(
          verifiedPayments._sum.amount ?? 0
        ),
        pendingPayments,
        pendingOrders,
      },
    });
  } catch (error) {
    console.error("Admin dashboard statistics error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to load dashboard statistics.",
      },
      { status: 500 }
    );
  }
}
