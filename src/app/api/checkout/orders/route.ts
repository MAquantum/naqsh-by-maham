
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import prisma from "@/lib/prisma";

type CustomisationField = {
    id?: string;
    name: string;
    type:
      | "text"
      | "textarea"
      | "select"
      | "radio"
      | "checkbox"
      | "date"
      | "file";
    required: boolean;
    placeholder?: string;
    helpText?: string;
    options?: string[];
    accept?: string;
  };
  
  const validCustomisationTypes = [
    "text",
    "textarea",
    "select",
    "radio",
    "checkbox",
    "date",
    "file",
  ];
  
  function parseCustomisationFields(
    value: unknown
  ): CustomisationField[] | null {
    if (!Array.isArray(value)) return null;
  
    const valid = value.every((field: unknown) => {
      if (
        typeof field !== "object" ||
        field === null ||
        Array.isArray(field)
      ) {
        return false;
      }
  
      const item = field as Record<string, unknown>;
  
      return (
        typeof item.name === "string" &&
        item.name.trim().length > 0 &&
        typeof item.type === "string" &&
        validCustomisationTypes.includes(item.type) &&
        typeof item.required === "boolean" &&
        (item.options === undefined ||
          (Array.isArray(item.options) &&
            item.options.every(
              (option) => typeof option === "string"
            )))
      );
    });
  
    return valid ? (value as CustomisationField[]) : null;
  }
const orderSchema = z.object({
  deliveryMethod: z.enum(["HOME_DELIVERY", "LOCAL_PICKUP"]),
  addressId: z.string().optional(),
  notes: z.string().trim().max(1000).optional(),
  items: z
    .array(
      z.object({
        productSlug: z.string().min(1),
        quantity: z.number().int().min(1).max(10),
        customisation: z
        .record(
          z.string(),
          z.union([
            z.string(),
            z.array(z.string()),
          ])
        )
        .default({}),
      })
    )
    .min(1)
    .max(20),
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
    const validation = orderSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: "Please check your checkout details." },
        { status: 400 }
      );
    }

    const { deliveryMethod, addressId, notes, items } = validation.data;

    // Verify delivery address ownership.
    let address = null;

    if (deliveryMethod === "HOME_DELIVERY") {
      if (!addressId) {
        return NextResponse.json(
          { success: false, message: "Please select a delivery address." },
          { status: 400 }
        );
      }

      address = await prisma.address.findFirst({
        where: {
          id: addressId,
          customerId,
        },
      });

      if (!address) {
        return NextResponse.json(
          { success: false, message: "Selected address was not found." },
          { status: 404 }
        );
      }
    }

    // Validate products and calculate prices from the server catalogue.
    const verifiedItems = [];

    for (const item of items) {
        const product = await prisma.product.findFirst({
            where: {
              slug: item.productSlug,
              isActive: true,
            },
          });

      if (!product) {
        return NextResponse.json(
          {
            success: false,
            message: `Product ${item.productSlug} was not found.`,
          },
          { status: 404 }
        );
      }
      const customisationFields = parseCustomisationFields(
        product.customisation
      );
      
      if (!customisationFields) {
        return NextResponse.json(
          {
            success: false,
            message: `Product customisation configuration is invalid for ${product.name}.`,
          },
          { status: 500 }
        );
      }
      if (!product.inStock) {
        return NextResponse.json(
          {
            success: false,
            message: `${product.name} is currently out of stock.`,
          },
          { status: 400 }
        );
      }

      // Check required customisation fields.
      // Validate required fields and allowed customisation values.

      for (const field of customisationFields) {
        const value = item.customisation[field.name];
      
        const isEmpty =
          value === undefined ||
          (typeof value === "string" && !value.trim()) ||
          (Array.isArray(value) && value.length === 0);
      
        // Required field validation
        if (field.required && isEmpty) {
          return NextResponse.json(
            {
              success: false,
              message: `Please provide ${field.name} for ${product.name}.`,
            },
            { status: 400 }
          );
        }
      
        if (isEmpty) continue;
      
        // Text and textarea validation
        if (field.type === "text" || field.type === "textarea") {
          if (typeof value !== "string" || value.length > 500) {
            return NextResponse.json(
              {
                success: false,
                message: `Invalid or too-long response for ${field.name}.`,
              },
              { status: 400 }
            );
          }
        }
      
        // Dropdown and radio validation
        if (field.type === "select" || field.type === "radio") {
          if (
            typeof value !== "string" ||
            !(field.options ?? []).includes(value)
          ) {
            return NextResponse.json(
              {
                success: false,
                message: `Invalid option selected for ${field.name}.`,
              },
              { status: 400 }
            );
          }
        }
      
        // Checkbox validation
        if (field.type === "checkbox") {
          if (
            !Array.isArray(value) ||
            value.length > (field.options ?? []).length ||
            value.some(
              (option) =>
                typeof option !== "string" ||
                !(field.options ?? []).includes(option)
            ) ||
            new Set(value).size !== value.length
          ) {
            return NextResponse.json(
              {
                success: false,
                message: `Invalid selections for ${field.name}.`,
              },
              { status: 400 }
            );
          }
        }
      
        // Date validation
        if (field.type === "date") {
          if (
            typeof value !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
            !Number.isFinite(Date.parse(`${value}T00:00:00Z`)) ||
            new Date(`${value}T00:00:00Z`).toISOString().slice(0, 10) !== value
          ) {
            return NextResponse.json(
              {
                success: false,
                message: `Invalid date provided for ${field.name}.`,
              },
              { status: 400 }
            );
          }
        }
      
        // File uploads are not enabled yet
        if (field.type === "file") {
          return NextResponse.json(
            {
              success: false,
              message: "File uploads are not available yet. Please contact us separately.",
            },
            { status: 400 }
          );
        }
      }
      
  
   
      // Reject unexpected customisation fields.
      const allowedFields = new Set(
        customisationFields.map((field) => field.name)
      );

      const hasUnexpectedField = Object.keys(item.customisation).some(
        (name) => !allowedFields.has(name)
      );

      if (hasUnexpectedField) {
        return NextResponse.json(
          {
            success: false,
            message: `Invalid customisation details for ${product.name}.`,
          },
          { status: 400 }
        );
      }

      const unitPrice = Number(product.price);

      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        throw new Error(`Invalid catalogue price for ${product.slug}`);
      }

      verifiedItems.push({
        product,
        quantity: item.quantity,
        customisation: item.customisation,
        unitPrice,
      });
    }

    const subtotal = verifiedItems.reduce(
      (total, item) => total + item.unitPrice * item.quantity,
      0
    );

    const deliveryFee = 0;
    const total = subtotal + deliveryFee;

    const orderNumber = `NQ-${Date.now()}-${randomUUID()
      .slice(0, 8)
      .toUpperCase()}`;

    // Create the order, its items and pending payment together.
    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerId,
        deliveryMethod,
        subtotal,
        deliveryFee,
        total,
        notes: notes || null,

        shippingName: address?.fullName ?? null,
        shippingPhone: address?.phone ?? null,
        addressLine1: address?.addressLine1 ?? null,
        addressLine2: address?.addressLine2 ?? null,
        city: address?.city ?? null,
        state: address?.state ?? null,
        postalCode: address?.postalCode ?? null,
        country: address?.country ?? null,

        items: {
          create: verifiedItems.map((item) => ({
            productName: item.product.name,
            productSlug: item.product.slug,
            unitPrice: item.unitPrice,
            quantity: item.quantity,
            customisation: item.customisation,
          })),
        },

        payments: {
          create: {
            amount: total,
            method: "MANUAL",
            status: "PENDING",
          },
        },
      },
      select: {
        id: true,
        orderNumber: true,
        status: true,
        paymentStatus: true,
        subtotal: true,
        deliveryFee: true,
        total: true,
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Your order has been placed successfully.",
        order,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Order placement error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to place your order. Please try again.",
      },
      { status: 500 }
    );
  }
}
