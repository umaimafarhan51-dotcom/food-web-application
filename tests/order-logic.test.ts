import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  calculateDiscount,
  calculateOrderTotals,
  canTransitionOrderStatus,
  roundMoney,
} from "../src/lib/constants";

describe("ZESTORA order calculation & lifecycle rules", () => {
  it("calculates subtotal, delivery fee, and total accurately", () => {
    const result = calculateOrderTotals({
      items: [
        { price: 12.5, quantity: 2 },
        { price: 4.99, quantity: 1 },
      ],
      deliveryFee: 2.99,
      freeDeliveryThreshold: 35,
    });
    assert.equal(result.subtotal, 29.99);
    assert.equal(result.deliveryFee, 2.99);
    assert.equal(result.discount, 0);
    assert.equal(result.totalAmount, 32.98);
    assert.equal(result.qualifiesFreeDelivery, false);
  });

  it("waives delivery fee when free delivery threshold is met", () => {
    const result = calculateOrderTotals({
      items: [{ price: 20, quantity: 2 }],
      deliveryFee: 3.49,
      freeDeliveryThreshold: 35,
    });
    assert.equal(result.subtotal, 40);
    assert.equal(result.deliveryFee, 0);
    assert.equal(result.totalAmount, 40);
    assert.equal(result.qualifiesFreeDelivery, true);
  });

  it("applies percentage coupon with max discount cap", () => {
    const discount = calculateDiscount(60, {
      discountType: "PERCENT",
      discountValue: 20,
      minOrder: 15,
      maxDiscount: 8,
      isActive: true,
    });
    assert.equal(discount, 8);
  });

  it("ignores inactive coupon or orders below minimum", () => {
    assert.equal(
      calculateDiscount(10, {
        discountType: "FLAT",
        discountValue: 5,
        minOrder: 15,
        isActive: true,
      }),
      0
    );
    assert.equal(
      calculateDiscount(50, {
        discountType: "PERCENT",
        discountValue: 15,
        minOrder: 10,
        isActive: false,
      }),
      0
    );
  });

  it("enforces valid order status transitions", () => {
    assert.equal(canTransitionOrderStatus("PENDING", "CONFIRMED"), true);
    assert.equal(canTransitionOrderStatus("PENDING", "REJECTED"), true);
    assert.equal(canTransitionOrderStatus("PENDING", "DELIVERED"), false);
    assert.equal(canTransitionOrderStatus("CONFIRMED", "PREPARING"), true);
    assert.equal(canTransitionOrderStatus("RIDER_ASSIGNED", "PICKED_UP"), true);
    assert.equal(canTransitionOrderStatus("PICKED_UP", "OUT_FOR_DELIVERY"), true);
    assert.equal(canTransitionOrderStatus("OUT_FOR_DELIVERY", "DELIVERED"), true);
    assert.equal(canTransitionOrderStatus("DELIVERED", "PREPARING"), false);
  });

  it("rounds money cleanly to 2 decimals", () => {
    assert.equal(roundMoney(10.005), 10.01);
    assert.equal(roundMoney(19.99 + 0.01), 20);
  });
});
