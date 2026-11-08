
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import prisma from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Verify customer session
    const token = request.cookies.get("naqsh-session")?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: "Please log in." },
        { status: 401 }
      );
    }

    const jwtSecret = process.env.JWT_SECRET;

    if (!jwtSecret) {
      throw new Error("JWT_SECRET is not configured.");
    }

    const secret = new TextEncoder().encode(jwtSecret);

    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
    });

    if (!payload.sub) {
      return NextResponse.json(
        { success: false, message: "Invalid session." },
        { status: 401 }
      );
    }

    const { id } = await params;

    // Atomic update: only eligible orders belonging to this customer
    const result = await prisma.order.updateMany({
      where: {
        id,
        customerId: payload.sub,
        status: {
          notIn: ["CANCELLED", "DELIVERED"],
        },
        paymentStatus: {
          in: ["PENDING", "SUBMITTED"],
        },
      },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
        cancelledBy: "CUSTOMER",
        cancellationReason: "Cancelled by customer",
        refundRequired: false,
      },
    });

    if (result.count === 0) {
      const order = await prisma.order.findFirst({
        where: {
          id,
          customerId: payload.sub,
        },
        select: {
          status: true,
          paymentStatus: true,
        },
      });

      if (!order) {
        return NextResponse.json(
          { success: false, message: "Order not found." },
          { status: 404 }
        );
      }

      if (order.status === "CANCELLED") {
        return NextResponse.json(
          { success: false, message: "This order is already cancelled." },
          { status: 409 }
        );
      }

      if (order.status === "DELIVERED") {
        return NextResponse.json(
          { success: false, message: "Delivered orders cannot be cancelled." },
          { status: 409 }
        );
      }

      if (order.paymentStatus === "VERIFIED") {
        return NextResponse.json(
          {
            success: false,
            message: "Payment has been verified. Please contact us to request cancellation.",
          },
          { status: 403 }
        );
      }

      return NextResponse.json(
        { success: false, message: "Unable to cancel this order." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Your order has been cancelled successfully.",
    });
  } catch (error) {
    console.error("Customer order cancellation error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to cancel your order.",
      },
      { status: 500 }
    );
  }
}
