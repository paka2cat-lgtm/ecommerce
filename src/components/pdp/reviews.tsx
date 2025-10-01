import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ReviewForm } from "./review-form";
import { Star } from "lucide-react";

interface ReviewsProps {
  productId: string;
}

export async function Reviews({ productId }: ReviewsProps) {
  const session = await auth();

  const reviews = await prisma.review.findMany({
    where: { productId },
    include: { user: true },
    orderBy: { createdAt: "desc" },
  });

  const averageRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <h2 className="text-2xl font-semibold">Reviews</h2>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <Star
              key={star}
              className={`h-5 w-5 ${star <= averageRating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`}
            />
          ))}
          <span className="ml-2 text-sm text-muted-foreground">
            ({reviews.length} reviews)
          </span>
        </div>
      </div>

      {session && <ReviewForm productId={productId} />}

      <div className="space-y-4">
        {reviews.map((review) => (
          <div key={review.id} className="p-4 border rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${star <= review.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`}
                  />
                ))}
              </div>
              <span className="font-medium">{review.user.name}</span>
              <span className="text-sm text-muted-foreground">
                {review.createdAt.toLocaleDateString()}
              </span>
            </div>
            {review.title && <h4 className="font-medium">{review.title}</h4>}
            <p className="text-muted-foreground">{review.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
