"use client";

import { useState } from "react";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Star } from "lucide-react";
import type { Id } from "@/convex/_generated/dataModel";

interface ReviewFormProps {
  bookingId: Id<"bookings">;
  routeId: Id<"routes">;
  userId: string;
  onSuccess?: () => void;
}

export function ReviewForm({ bookingId, routeId, userId, onSuccess }: ReviewFormProps) {
  const createReview = useMutation(api.reviews.create);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [driverRating, setDriverRating] = useState(0);
  const [vehicleRating, setVehicleRating] = useState(0);
  const [serviceRating, setServiceRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) {
      alert("Please provide an overall rating");
      return;
    }

    setIsSubmitting(true);
    try {
      await createReview({
        bookingId,
        userId,
        routeId,
        rating,
        comment: comment || null,
        driverRating: driverRating || null,
        vehicleRating: vehicleRating || null,
        serviceRating: serviceRating || null,
      });
      onSuccess?.();
      alert("Thank you for your review!");
    } catch (error) {
      alert("Failed to submit review. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const StarRating = ({
    rating,
    onRatingChange,
    label,
  }: {
    rating: number;
    onRatingChange: (rating: number) => void;
    label: string;
  }) => (
    <div className="space-y-2">
      <label className="text-sm font-medium">{label}</label>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onRatingChange(star)}
            onMouseEnter={() => setHoverRating(star)}
            onMouseLeave={() => setHoverRating(0)}
            className="focus:outline-none"
          >
            <Star
              className={`h-6 w-6 ${
                star <= (hoverRating || rating)
                  ? "fill-yellow-400 text-yellow-400"
                  : "text-gray-300"
              }`}
            />
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Rate Your Experience</CardTitle>
        <CardDescription>
          Help us improve by sharing your experience
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <StarRating
            rating={rating}
            onRatingChange={setRating}
            label="Overall Rating *"
          />

          <StarRating
            rating={driverRating}
            onRatingChange={setDriverRating}
            label="Driver Rating (Optional)"
          />

          <StarRating
            rating={vehicleRating}
            onRatingChange={setVehicleRating}
            label="Vehicle Condition (Optional)"
          />

          <StarRating
            rating={serviceRating}
            onRatingChange={setServiceRating}
            label="Customer Service (Optional)"
          />

          <div>
            <label className="block text-sm font-medium mb-2">
              Your Review (Optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full min-h-[100px] px-3 py-2 border border-gray-300 rounded-md"
              placeholder="Share your experience..."
            />
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Submit Review"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

