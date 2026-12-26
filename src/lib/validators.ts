import { z } from "zod";

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be at least 2 characters").max(80),
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  phone: z.string().trim().max(25).optional(),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
  role: z.enum(["CUSTOMER", "RESTAURANT", "RIDER"]).default("CUSTOMER"),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1, "Label is required").max(40),
  fullAddress: z.string().trim().min(5, "Full address is required").max(200),
  city: z.string().trim().min(2).max(60).default("Metro City"),
  instructions: z.string().trim().max(200).optional(),
  isDefault: z.boolean().optional(),
});

export const createOrderSchema = z.object({
  restaurantId: z.string().min(1),
  addressId: z.string().optional(),
  deliveryAddress: z.string().trim().min(5, "Delivery address is required").max(250),
  paymentMethod: z.enum(["COD", "CARD"]),
  couponCode: z.string().trim().max(30).optional().nullable(),
  notes: z.string().trim().max(300).optional().nullable(),
  cardLast4: z.string().regex(/^\d{4}$/).optional().nullable(),
  items: z
    .array(
      z.object({
        itemId: z.string().min(1),
        quantity: z.number().int().min(1).max(30),
      })
    )
    .min(1, "Your cart is empty"),
});

export const menuItemSchema = z.object({
  restaurantId: z.string().min(1).optional(),
  categoryId: z.string().min(1, "Category is required"),
  name: z.string().trim().min(2, "Item name is required").max(80),
  description: z.string().trim().min(5, "Description is required").max(300),
  price: z.number().positive("Price must be greater than zero").max(500),
  originalPrice: z.number().positive().max(500).optional().nullable(),
  imageUrl: z.string().trim().min(1, "Image URL is required"),
  isAvailable: z.boolean().default(true),
  isPopular: z.boolean().default(false),
  prepTime: z.string().trim().max(30).optional().nullable(),
  calories: z.number().int().positive().max(5000).optional().nullable(),
});

export const restaurantUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().min(5).max(400).optional(),
  cuisine: z.string().trim().min(2).max(80).optional(),
  address: z.string().trim().min(5).max(200).optional(),
  phone: z.string().trim().max(25).optional(),
  deliveryTime: z.string().trim().max(30).optional(),
  deliveryFee: z.number().min(0).max(50).optional(),
  minOrder: z.number().min(0).max(200).optional(),
  isOpen: z.boolean().optional(),
  promoTag: z.string().trim().max(40).optional().nullable(),
  imageUrl: z.string().trim().optional(),
});

export const couponSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3)
    .max(20)
    .transform((v) => v.toUpperCase()),
  description: z.string().trim().min(3).max(160),
  discountType: z.enum(["PERCENT", "FLAT"]),
  discountValue: z.number().positive().max(100),
  minOrder: z.number().min(0).max(500).default(0),
  maxDiscount: z.number().positive().max(500).optional().nullable(),
  isActive: z.boolean().default(true),
});

export const reviewSchema = z.object({
  orderId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(500).optional(),
});

export const complaintSchema = z.object({
  orderNumber: z.string().trim().max(30).optional().nullable(),
  subject: z.string().trim().min(3).max(120),
  message: z.string().trim().min(10).max(1000),
});
