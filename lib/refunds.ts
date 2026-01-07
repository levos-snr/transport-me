import { CANCELLATION_POLICY } from "./constants";

export interface RefundCalculation {
  refundAmount: number;
  cancellationFee: number;
  refundPercentage: number;
  reason: string;
  canRefund: boolean;
}

/**
 * Calculate refund amount based on cancellation policy
 */
export function calculateRefund(
  bookingAmount: number,
  cancellationTime: Date,
  departureTime: Date
): RefundCalculation {
  const hoursUntilDeparture = 
    (departureTime.getTime() - cancellationTime.getTime()) / (1000 * 60 * 60);

  if (hoursUntilDeparture >= CANCELLATION_POLICY.FULL_REFUND_HOURS) {
    // Full refund
    return {
      refundAmount: bookingAmount,
      cancellationFee: 0,
      refundPercentage: 100,
      reason: `Cancelled more than ${CANCELLATION_POLICY.FULL_REFUND_HOURS} hours before departure`,
      canRefund: true,
    };
  } else if (hoursUntilDeparture >= CANCELLATION_POLICY.PARTIAL_REFUND_HOURS) {
    // Partial refund (50%)
    const refundAmount = bookingAmount * (CANCELLATION_POLICY.PARTIAL_REFUND_PERCENTAGE / 100);
    const cancellationFee = bookingAmount - refundAmount;
    return {
      refundAmount: Math.round(refundAmount),
      cancellationFee: Math.round(cancellationFee),
      refundPercentage: CANCELLATION_POLICY.PARTIAL_REFUND_PERCENTAGE,
      reason: `Cancelled between ${CANCELLATION_POLICY.PARTIAL_REFUND_HOURS} and ${CANCELLATION_POLICY.FULL_REFUND_HOURS} hours before departure`,
      canRefund: true,
    };
  } else if (hoursUntilDeparture >= CANCELLATION_POLICY.NO_REFUND_HOURS) {
    // No refund
    return {
      refundAmount: 0,
      cancellationFee: bookingAmount,
      refundPercentage: 0,
      reason: `Cancelled less than ${CANCELLATION_POLICY.NO_REFUND_HOURS} hours before departure. No refund available.`,
      canRefund: false,
    };
  } else {
    // Too late to cancel
    return {
      refundAmount: 0,
      cancellationFee: bookingAmount,
      refundPercentage: 0,
      reason: `Cannot cancel less than ${CANCELLATION_POLICY.NO_REFUND_HOURS} hours before departure`,
      canRefund: false,
    };
  }
}

/**
 * Format refund information for display
 */
export function formatRefundInfo(calculation: RefundCalculation): string {
  if (!calculation.canRefund) {
    return calculation.reason;
  }

  return `${calculation.reason}. Refund: KES ${calculation.refundAmount.toLocaleString()} (${calculation.refundPercentage}%)`;
}

