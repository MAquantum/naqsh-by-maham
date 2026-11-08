
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAdminFromRequest } from "@/lib/admin-auth";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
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

    const result = await prisma.$transaction(
      async (tx) => {
        const payment = await tx.payment.findUnique({
          where: { id },
          include: {
            order: {
              select: {
                id: true,
                orderNumber: true,
              },
            },
          },
        });

        if (!payment) {
          throw new Error("PAYMENT_NOT_FOUND");
        }

        if (payment.method !== "MANUAL") {
          throw new Error("NOT_MANUAL_PAYMENT");
        }

        if (!["PENDING", "SUBMITTED"].includes(payment.status)) {
          throw new Error("PAYMENT_ALREADY_PROCESSED");
        }

        const updatedPayment = await tx.payment.update({
          where: { id },
          data: {
            status: "VERIFIED",
            verifiedAt: new Date(),
          },
        });

        await tx.order.update({
          where: { id: payment.order.id },
          data: {
            paymentStatus: "VERIFIED",
          },
        });

        return {
          paymentId: updatedPayment.id,
          orderNumber: payment.order.orderNumber,
          status: updatedPayment.status,
        };
      },
      {
        maxWait: 10000,
        timeout: 15000,
      }
    );

    return NextResponse.json({
      success: true,
      message: "Manual payment verified successfully.",
      result,
    });
  } catch (error) {
    if (error instanceof Error) {
      const messages: Record<string, string> = {
        PAYMENT_NOT_FOUND: "Payment not found.",
        NOT_MANUAL_PAYMENT: "This payment is not a manual payment.",
        PAYMENT_ALREADY_PROCESSED: "This payment has already been processed.",
      };

      if (messages[error.message]) {
        return NextResponse.json(
          { success: false, message: messages[error.message] },
          { status: 400 }
        );
      }
    }

    console.error("Payment verification error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to verify payment.",
      },
      { status: 500 }
    );
  }
}
