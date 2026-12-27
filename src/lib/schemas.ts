import { z } from "zod";

export const contactSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(10),
  message: z.string().min(10),
});

export const authLoginSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.union([
    z.email(),
    z.literal("muhammetdemirel@riva"),
  ])),
  password: z.string().min(6).max(128),
  redirectTo: z.string().max(256).optional(),
});

export const authRegisterSchema = z
  .object({
    name: z.string().min(2).max(120).trim(),
    email: z.string().email().max(254).trim().toLowerCase(),
    phone: z.string().trim().pipe(z.union([z.literal(""),z.string().min(10).max(20)])).transform(value => value || undefined).optional(),
    password: z
      .string()
      .min(8)
      .max(128)
      .regex(/[A-Za-z]/, "Şifre en az bir harf içermeli.")
      .regex(/[0-9]/, "Şifre en az bir rakam içermeli."),
    confirmPassword: z.string().min(8).max(128),
  })
  .refine((input) => input.password === input.confirmPassword, {
    message: "Şifreler eşleşmiyor.",
    path: ["confirmPassword"],
  });

// ── Account schemas ───────────────────────────────────────────────────────────

export const profileUpdateSchema = z.object({
  birthDate: z.string().max(32).trim().optional().or(z.literal("")),
  name: z.string().min(2).max(120).trim(),
  email: z.string().email().max(254).trim().toLowerCase(),
  phone: z.string().min(10).max(20).trim().optional().or(z.literal("")),
  currentPassword: z.string().min(6).max(128).optional().or(z.literal("")),
});

export const passwordUpdateSchema = z
  .object({
    currentPassword: z.string().min(6).max(128),
    nextPassword: z
      .string()
      .min(8)
      .max(128)
      .regex(/[A-Za-z]/, "Şifre en az bir harf içermeli.")
      .regex(/[0-9]/, "Şifre en az bir rakam içermeli."),
    confirmPassword: z.string().min(8).max(128),
  })
  .refine((input) => input.nextPassword === input.confirmPassword, {
    message: "Şifreler eşleşmiyor.",
    path: ["confirmPassword"],
  });

export const addressCreateSchema = z.object({
  title: z.string().min(1).max(64).trim(),
  fullName: z.string().min(2).max(128).trim(),
  phone: z.string().min(10).max(20).trim(),
  city: z.string().min(2).max(64).trim(),
  district: z.string().min(2).max(64).trim(),
  neighborhood: z.string().min(2).max(128).trim(),
  addressLine: z.string().min(5).max(512).trim(),
  postalCode: z.string().max(10).trim().optional(),
  isDefault: z.boolean().optional(),
});

export const addressUpdateSchema = addressCreateSchema.partial();

export const returnRequestCreateSchema = z.object({
  orderId: z.string().min(1),
  requestType: z.enum(["CANCEL", "REFUND"]),
  itemIds: z.array(z.string().min(1)).min(1),
  reason: z.string().min(3).max(160).trim(),
  note: z.string().max(1000).trim().optional().or(z.literal("")),
});

// ── Admin schemas ─────────────────────────────────────────────────────────────

export const adminProductSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).optional(),
  shortDescription: z.string().min(2),
  description: z.string().min(2),
  imageUrl: z.string().min(1).optional(),
  sku: z.string().min(1),
  basePrice: z.number().positive(),
  compareAtPrice: z.number().positive().optional(),
  costPrice: z.number().nonnegative().optional(),
  isActive: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  stockTracking: z.boolean().optional(),
  stockQuantity: z.number().int().nonnegative().optional(),
  minPreparationHours: z.number().int().nonnegative().optional(),
  categoryId: z.string().min(1),
});

export const adminProductPatchSchema = adminProductSchema.partial();

export const adminCategorySchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2).optional(),
  description: z.string().optional(),
  imageUrl: z.string().url().optional(),
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().nonnegative().optional(),
});

export const adminCategoryPatchSchema = adminCategorySchema.partial();

export const adminCouponSchema = z.object({
  code: z.string().min(2).toUpperCase(),
  type: z.enum(["PERCENT", "FIXED"]),
  value: z.number().positive(),
  minOrderAmount: z.number().nonnegative(),
  maxDiscountAmount: z.number().positive().optional(),
  usageLimit: z.number().int().positive().optional(),
  startsAt: z.string().min(1),
  endsAt: z.string().min(1),
  isActive: z.boolean().optional(),
});

export const adminCouponPatchSchema = adminCouponSchema.partial();

export const adminOrderStatusSchema = z.object({
  status: z.enum([
    "PENDING",
    "PAID",
    "PREPARING",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "CANCELLED",
    "REFUNDED",
  ]),
  paymentStatus: z
    .enum(["UNPAID", "PAID", "FAILED", "REFUNDED"])
    .optional(),
});

export const adminInquiryStatusSchema = z.object({
  status: z.enum(["NEW", "REVIEWING", "QUOTED", "WON", "LOST"]),
});

export const adminWholesaleProductSchema = z.object({
  productId: z.string().min(1).max(128),
  price: z.number().nonnegative().max(100_000_000).nullable(),
  minimumOrderQuantity: z.number().int().positive().max(1_000_000),
  packageQuantity: z.number().int().positive().max(1_000_000),
  saleUnit: z.enum(["UNIT", "BUNCH", "PACK", "BOX"]),
  isActive: z.boolean(),
});

export const adminWholesaleProductPatchSchema = adminWholesaleProductSchema
  .omit({ productId: true })
  .partial()
  .refine((value) => Object.keys(value).length > 0, "En az bir alan güncellenmelidir.");

export const adminWholesaleCatalogFilterSchema = z.object({
  q: z.string().trim().max(100).optional().default(""),
  category: z.string().trim().max(120).regex(/^[a-z0-9-]*$/).optional().default(""),
  active: z.enum(["all", "active", "inactive"]).optional().default("all"),
});

export const adminSettingsPatchSchema = z.record(z.string(), z.string());

export const couponValidationSchema = z.object({
  code: z.string().min(2).max(64).trim(),
  subtotal: z.number().nonnegative().max(1_000_000),
});

export const checkoutValidationSchema = z.object({
  customerName: z.string().min(2).max(128).trim(),
  customerPhone: z.string().min(10).max(20).trim(),
  customerEmail: z.string().email().max(254).trim().toLowerCase(),
  recipientName: z.string().min(2).max(128).trim(),
  recipientPhone: z.string().min(10).max(20).trim(),
  city: z.string().min(2).max(64).trim(),
  district: z.string().min(2).max(64).trim(),
  neighborhood: z.string().min(2).max(128).trim(),
  addressLine: z.string().min(5).max(512).trim(),
  deliveryDate: z.string().min(1).max(32).trim(),
  deliverySlot: z.string().min(1).max(64).trim(),
  paymentMethod: z.enum(["CARD", "BANK_TRANSFER", "CASH_ON_DELIVERY"]),
  cardMessage: z.string().max(512).optional(),
  note: z.string().max(1024).optional(),
  couponCode: z.string().max(64).optional(),
});

const wholesaleQuoteItemSchema = z.object({
  wholesaleProductId: z.string().min(1).max(128),
  quantity: z.number().int().positive().max(1_000_000),
});

export const wholesaleInquirySchema = z
  .object({
    fullName: z.string().trim().min(2).max(128),
    companyName: z.string().trim().max(128).optional(),
    phone: z.string().trim().max(24).regex(/^\+?[0-9 ()-]+$/).refine(value => /^\d{10,15}$/.test(value.replace(/\D/g, ""))),
    email: z.string().trim().email().max(254),
    city: z.string().trim().min(2).max(64),
    district: z.string().trim().min(2).max(64),
    eventType: z.string().trim().min(2).max(128),
    eventDate: z.iso.date(),
    quantity: z.number().int().positive().max(1_000_000),
    budget: z.number().positive().max(99_999_999.99).multipleOf(0.01),
    details: z.string().trim().min(10).max(4_000),
    items: z.array(wholesaleQuoteItemSchema).max(50).optional().default([]),
  })
  .superRefine((value, context) => {
    const ids = new Set<string>();
    value.items.forEach((item, index) => {
      if (ids.has(item.wholesaleProductId)) {
        context.addIssue({
          code: "custom",
          message: "Teklif listesinde aynı ürün birden fazla kez bulunamaz.",
          path: ["items", index, "wholesaleProductId"],
        });
      }
      ids.add(item.wholesaleProductId);
    });
  });

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().optional(),
  quantity: z.number().int().positive(),
  note: z.string().optional(),
  selectedOptions: z.record(z.string(), z.union([z.string(), z.boolean()])).optional(),
});

export const createOrderSchema = checkoutValidationSchema.extend({
  items: z.array(cartItemSchema).min(1).max(100),
});

export const orderTrackingLookupSchema = z.object({
  orderNumber: z.string().trim().min(3).max(64),
  contact: z.string().trim().min(5).max(254),
});
