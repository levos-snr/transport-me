"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Star } from "lucide-react";
import { format } from "date-fns";

interface Review {
  _id: string;
  rating: number;
  comment: string | null;
  driverRating: number | null;
  vehicleRating: number | null;
  serviceRating: number | null;
  createdAt: number;
  userId: string;
}

interface ReviewListProps {
  reviews: Review[];
  showUserInfo?: boolean;
}

export function ReviewList({ reviews, showUserInfo = false }: ReviewListProps) {
  if (reviews.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>No reviews yet. Be the first to review!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((review) => (
        <Card key={review._id}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${
                      star <= review.rating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                ))}
                <span className="text-sm font-medium ml-2">{review.rating}/5</span>
              </div>
              <span className="text-xs text-gray-500">
                {format(new Date(review.createdAt), "MMM dd, yyyy")}
              </span>
            </div>

            {review.comment && (
              <p className="text-sm text-gray-700 mb-3">{review.comment}</p>
            )}

            {(review.driverRating || review.vehicleRating || review.serviceRating) && (
              <div className="flex flex-wrap gap-4 text-xs text-gray-600">
                {review.driverRating && (
                  <div>
                    Driver: {review.driverRating}/5
                  </div>
                )}
                {review.vehicleRating && (
                  <div>
                    Vehicle: {review.vehicleRating}/5
                  </div>
                )}
                {review.serviceRating && (
                  <div>
                    Service: {review.serviceRating}/5
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

