import { describe, it, expect } from "bun:test";
import { calculatePayPalFee } from "@/utils/paypal";
import {
  PAYPAL_MICRO_FEE_PERCENTAGE,
  PAYPAL_MICRO_FEE_FIXED,
  PAYPAL_FEE_PERCENTAGE,
  PAYPAL_FEE_FIXED,
  PAYPAL_FEE_THRESHOLD,
} from "@/constants/paypal";

// Helper to calculate expected fee using micro-payment formula
const calculateMicroFee = (baseAmount: number): number => {
  const totalAmount =
    (baseAmount + PAYPAL_MICRO_FEE_FIXED) / (1 - PAYPAL_MICRO_FEE_PERCENTAGE);
  return Math.ceil((totalAmount - baseAmount) * 100) / 100;
};

// Helper to calculate expected fee using standard formula
const calculateStandardFee = (baseAmount: number): number => {
  const totalAmount =
    (baseAmount + PAYPAL_FEE_FIXED) / (1 - PAYPAL_FEE_PERCENTAGE);
  return Math.ceil((totalAmount - baseAmount) * 100) / 100;
};

// Helper to determine which tier applies and calculate accordingly
const calculateExpectedFee = (baseAmount: number): number => {
  const microTotal =
    (baseAmount + PAYPAL_MICRO_FEE_FIXED) / (1 - PAYPAL_MICRO_FEE_PERCENTAGE);
  if (microTotal > PAYPAL_FEE_THRESHOLD) {
    return calculateStandardFee(baseAmount);
  }
  return calculateMicroFee(baseAmount);
};

describe("calculatePayPalFee", () => {
  describe("edge cases", () => {
    it("should return 0 for undefined input", () => {
      expect(calculatePayPalFee(undefined)).toBe(0);
    });

    it("should return 0 for 0 input", () => {
      expect(calculatePayPalFee(0)).toBe(0);
    });
  });

  describe("micro-payment tier (small amounts where total stays below threshold)", () => {
    const microTierAmounts = [1, 5, 10, 15, 20];

    for (const amount of microTierAmounts) {
      it(`should calculate fee for $${amount} using micro-payment formula`, () => {
        const fee = calculatePayPalFee(amount);
        const expectedFee = calculateMicroFee(amount);

        // Verify this amount actually falls in micro tier
        const microTotal =
          (amount + PAYPAL_MICRO_FEE_FIXED) / (1 - PAYPAL_MICRO_FEE_PERCENTAGE);
        expect(microTotal).toBeLessThanOrEqual(PAYPAL_FEE_THRESHOLD);

        expect(fee).toBe(expectedFee);
      });
    }
  });

  describe("standard tier (larger amounts where total exceeds threshold)", () => {
    const standardTierAmounts = [30, 50, 100, 500];

    for (const amount of standardTierAmounts) {
      it(`should calculate fee for $${amount} using standard formula`, () => {
        const fee = calculatePayPalFee(amount);
        const expectedFee = calculateStandardFee(amount);

        // Verify this amount actually falls in standard tier
        const microTotal =
          (amount + PAYPAL_MICRO_FEE_FIXED) / (1 - PAYPAL_MICRO_FEE_PERCENTAGE);
        expect(microTotal).toBeGreaterThan(PAYPAL_FEE_THRESHOLD);

        expect(fee).toBe(expectedFee);
      });
    }
  });

  describe("threshold boundary behavior", () => {
    it("should switch to standard rates when micro calculation exceeds threshold", () => {
      // Find an amount near the boundary that triggers standard rates
      // Start with an amount that would be close to threshold with micro rates
      const testAmount = 26;
      const fee = calculatePayPalFee(testAmount);

      const microTotal =
        (testAmount + PAYPAL_MICRO_FEE_FIXED) /
        (1 - PAYPAL_MICRO_FEE_PERCENTAGE);

      if (microTotal > PAYPAL_FEE_THRESHOLD) {
        // Should use standard formula
        expect(fee).toBe(calculateStandardFee(testAmount));
      } else {
        // Should use micro formula
        expect(fee).toBe(calculateMicroFee(testAmount));
      }
    });

    it("should use micro rates for amounts where total stays at or below threshold", () => {
      // Find the maximum base amount that still qualifies for micro rates
      // Solve: (base + MICRO_FIXED) / (1 - MICRO_PCT) <= THRESHOLD
      // base <= THRESHOLD * (1 - MICRO_PCT) - MICRO_FIXED
      const maxMicroBase =
        PAYPAL_FEE_THRESHOLD * (1 - PAYPAL_MICRO_FEE_PERCENTAGE) -
        PAYPAL_MICRO_FEE_FIXED;
      const safeAmount = Math.floor(maxMicroBase);

      const fee = calculatePayPalFee(safeAmount);
      const microTotal =
        (safeAmount + PAYPAL_MICRO_FEE_FIXED) /
        (1 - PAYPAL_MICRO_FEE_PERCENTAGE);

      expect(microTotal).toBeLessThanOrEqual(PAYPAL_FEE_THRESHOLD);
      expect(fee).toBe(calculateMicroFee(safeAmount));
    });

    it("should use standard rates for amounts just above the micro threshold", () => {
      // Find the minimum base amount that triggers standard rates
      const maxMicroBase =
        PAYPAL_FEE_THRESHOLD * (1 - PAYPAL_MICRO_FEE_PERCENTAGE) -
        PAYPAL_MICRO_FEE_FIXED;
      const standardAmount = Math.ceil(maxMicroBase) + 1;

      const fee = calculatePayPalFee(standardAmount);
      const microTotal =
        (standardAmount + PAYPAL_MICRO_FEE_FIXED) /
        (1 - PAYPAL_MICRO_FEE_PERCENTAGE);

      expect(microTotal).toBeGreaterThan(PAYPAL_FEE_THRESHOLD);
      expect(fee).toBe(calculateStandardFee(standardAmount));
    });
  });

  describe("rounding behavior", () => {
    it("should produce fees with at most 2 decimal places", () => {
      const testAmounts = [1, 5, 10, 15, 20, 25, 30, 50, 75, 100];

      for (const amount of testAmounts) {
        const fee = calculatePayPalFee(amount);
        // Fee multiplied by 100 should be very close to an integer
        const feeInCents = fee * 100;
        expect(Math.abs(feeInCents - Math.round(feeInCents))).toBeLessThan(
          0.0001
        );
        expect(fee).toBeGreaterThan(0);
      }
    });

    it("should round up fractional cents (ceil behavior)", () => {
      // Test various amounts and verify the implementation rounds up
      const testAmounts = [7, 13, 42, 99];

      for (const amount of testAmounts) {
        const fee = calculatePayPalFee(amount);
        const expectedFee = calculateExpectedFee(amount);
        expect(fee).toBe(expectedFee);
      }
    });
  });

  describe("formula correctness", () => {
    it("should match expected formula for micro-payment amounts", () => {
      const testAmounts = [1, 5, 10, 15, 20];

      for (const baseAmount of testAmounts) {
        const fee = calculatePayPalFee(baseAmount);
        const expectedFee = calculateExpectedFee(baseAmount);
        expect(fee).toBe(expectedFee);
      }
    });

    it("should match expected formula for standard amounts", () => {
      const testAmounts = [30, 50, 75, 100, 250, 500];

      for (const baseAmount of testAmounts) {
        const fee = calculatePayPalFee(baseAmount);
        const expectedFee = calculateExpectedFee(baseAmount);
        expect(fee).toBe(expectedFee);
      }
    });

    it("should ensure total charged covers base amount after PayPal deduction", () => {
      // For any base amount, base + fee should result in the artist receiving at least baseAmount
      const testAmounts = [5, 10, 25, 50, 100, 500];

      for (const baseAmount of testAmounts) {
        const fee = calculatePayPalFee(baseAmount);
        const totalCharged = baseAmount + fee;

        // Determine which tier applies based on total charged
        const isMicro = totalCharged <= PAYPAL_FEE_THRESHOLD;
        const paypalDeduction = isMicro
          ? totalCharged * PAYPAL_MICRO_FEE_PERCENTAGE + PAYPAL_MICRO_FEE_FIXED
          : totalCharged * PAYPAL_FEE_PERCENTAGE + PAYPAL_FEE_FIXED;

        const artistReceives = totalCharged - paypalDeduction;

        // Artist should receive at least the base amount
        // Allow tiny variance for floating point precision
        expect(artistReceives).toBeGreaterThanOrEqual(baseAmount - 0.01);
      }
    });
  });

  describe("consistency across amount ranges", () => {
    it("should produce monotonically increasing fees as base amount increases", () => {
      let previousFee = 0;
      const amounts = [1, 5, 10, 20, 30, 50, 100, 200, 500];

      for (const amount of amounts) {
        const fee = calculatePayPalFee(amount);
        expect(fee).toBeGreaterThan(previousFee);
        previousFee = fee;
      }
    });

    it("should always return a positive fee for positive amounts", () => {
      const amounts = [0.01, 0.5, 1, 10, 100, 1000];

      for (const amount of amounts) {
        const fee = calculatePayPalFee(amount);
        expect(fee).toBeGreaterThan(0);
      }
    });
  });
});
