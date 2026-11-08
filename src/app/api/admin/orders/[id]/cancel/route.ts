
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminFromRequest } from "@/lib/admin-auth";
import { z } from "zod";

const cancelSchema = z.object({
  reason: z.string().trim().max(500).optional(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify admin access
    const admin = await getAdminFromRequest(request);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id } = await params;

    const body = await request.json();
    const validation = cancelSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Invalid cancellation details." },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(
      async (tx) => {
        const order = await tx.order.findUnique({
          where: { id },
          select: {
            id: true,
            orderNumber: true,
            status: true,
            paymentStatus: true,
          },
        });

        if (!order) {
          throw new Error("ORDER_NOT_FOUND");
        }

        if (order.status === "CANCELLED") {
          throw new Error("ORDER_ALREADY_CANCELLED");
        }

        if (order.status === "DELIVERED") {
          throw new Error("ORDER_ALREADY_DELIVERED");
        }

        const refundRequired =
          order.paymentStatus === "VERIFIED";

        await tx.order.update({
          where: { id },
          data: {
            status: "CANCELLED",
            cancelledAt: new Date(),
            cancelledBy: "ADMIN",
            cancellationReason:
              validation.data.reason || "Cancelled by admin",
            refundRequired,
          },
        });

        return {
          orderNumber: order.orderNumber,
          refundRequired,
        };
      },
      { maxWait: 10000, timeout: 15000 }
    );

    return NextResponse.json({
      success: true,
      message: "Order cancelled successfully.",
      ...result,
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "ORDER_NOT_FOUND") {
        return NextResponse.json(
          { success: false, message: "Order not found." },
          { status: 404 }
        );
      }

      if (
        error.message === "ORDER_ALREADY_CANCELLED" ||
        error.message === "ORDER_ALREADY_DELIVERED"
      ) {
        return NextResponse.json(
          { success: false, message: error.message },
          { status: 409 }
        );
      }
    }

    console.error("Admin order cancellation error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to cancel order.",
      },
      { status: 500 }
    );
  }
}
