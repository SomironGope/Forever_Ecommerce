
import {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "react-toastify";

import { ShopContext } from "../context/ShopContext";
import api from "../utils/axiosInstance";

// ==================== Star Rating ====================

const Stars = ({
  value = 0,
  interactive = false,
  onChange,
  size = "text-lg",
}) => {
  return (
    <div
      className="flex items-center gap-1"
      role={interactive ? "group" : "img"}
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) =>
        interactive ? (
          <button
            key={star}
            type="button"
            onClick={() => onChange?.(star)}
            aria-label={`Rate ${star} out of 5 stars`}
            aria-pressed={value === star}
            className={`${size} transition-transform duration-150 hover:scale-125 ${
              star <= value ? "text-amber-400" : "text-gray-300"
            }`}
          >
            ★
          </button>
        ) : (
          <span
            key={star}
            className={`${size} ${
              star <= value ? "text-amber-400" : "text-gray-200"
            }`}
          >
            ★
          </span>
        ),
      )}
    </div>
  );
};

// ==================== Review Section ====================

const ReviewSection = ({ productId,onReviewCountChange, onAverageRatingChange, }) => {
  const { token, user } = useContext(ShopContext);

  const [reviews, setReviews] = useState([]);
  const [totalReviews, setTotalReviews] = useState(0);
  const [averageRating, setAverageRating] = useState(0);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingReviewId, setDeletingReviewId] = useState(null);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [updating, setUpdating] = useState(false);

  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");

  // ==================== Fetch Reviews ====================

const fetchReview = useCallback(async () => {
  if (!productId) return;

  try {
    
    const response = await api.get(
      `/api/v1/review/product/${productId}`
    );

    if (response.data.success) {
      const fetchedReviews = response.data.reviews || [];

      const count = Number(
        response.data.totalReviews ?? fetchedReviews.length
      );

      const average = Number(response.data.averageRating) || 0;

      setReviews(fetchedReviews);
      setTotalReviews(count);
      setAverageRating(average);

      onReviewCountChange?.(count);
      onAverageRatingChange?.(average);
    }
  } catch (error) {
    console.error("Fetch Reviews Error:", error);

    toast.error(
      error.response?.data?.message || "Unable to load reviews"
    );
  } finally {
    setLoading(false);
  }
}, [
  productId,
  onReviewCountChange,
  onAverageRatingChange,
]);


useEffect(() => {
  const timer = setTimeout(() => {
    fetchReview();
  }, 0);

  return () => clearTimeout(timer);
}, [fetchReview]);


  // ==================== Rating Distribution ====================

  const distribution = useMemo(() => {
    const counts = {
      1: 0,
      2: 0,
      3: 0,
      4: 0,
      5: 0,
    };

    reviews.forEach((review) => {
      const reviewRating = Number(review.rating);

      if (reviewRating >= 1 && reviewRating <= 5) {
        counts[reviewRating]++;
      }
    });

    return counts;
  }, [reviews]);

  // ==================== Add Review ====================

  const handleAddReview = async (e) => {
    e.preventDefault();

    if (!token) {
      toast.error("Please login to write a review");
      return;
    }

    if (!comment.trim()) {
      toast.error("Please write your review");
      return;
    }

    if (submitting) return;

    try {
      setSubmitting(true);

      const response = await api.post("/api/v1/review/add", {
        productId,
        rating,
        comment: comment.trim(),
      });

      if (response.data.success) {
        toast.success(
          response.data.message || "Review submitted successfully",
        );

        setComment("");
        setRating(5);

        await fetchReview();
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to submit review",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==================== Delete Review ====================

  const handleDeleteReview = async (reviewId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?",
    );

    if (!confirmed || deletingReviewId) return;

    try {
      setDeletingReviewId(reviewId);

      const response = await api.delete(
        `/api/v1/review/${reviewId}`,
      );

      if (response.data.success) {
        toast.success(
          response.data.message || "Review deleted successfully",
        );

        await fetchReview();
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to delete review",
      );
    } finally {
      setDeletingReviewId(null);
    }
  };

  // ==================== Start Editing ====================

  const startEdit = (review) => {
    setEditingReviewId(review._id);
    setEditRating(Number(review.rating));
    setEditComment(review.comment || "");
  };

  // ==================== Cancel Editing ====================

  const cancelEdit = () => {
    setEditingReviewId(null);
    setEditRating(5);
    setEditComment("");
  };

  // ==================== Update Review ====================

  const handleUpdateReview = async (reviewId) => {
    if (!editComment.trim()) {
      toast.error("Review comment cannot be empty");
      return;
    }

    if (updating) return;

    try {
      setUpdating(true);

      const response = await api.put(
        `/api/v1/review/${reviewId}`,
        {
          rating: editRating,
          comment: editComment.trim(),
        },
      );

      if (response.data.success) {
        toast.success(
          response.data.message || "Review updated successfully",
        );

        cancelEdit();
        await fetchReview();
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update review",
      );
    } finally {
      setUpdating(false);
    }
  };

  // ==================== Check Review Owner ====================

  const isReviewOwner = (review) => {
    const reviewUserId =
      review.userId?._id || review.userId;

    const currentUserId = user?._id;

    return Boolean(
      reviewUserId &&
      currentUserId &&
      reviewUserId.toString() === currentUserId.toString(),
    );
  };

  // ==================== Format Date ====================

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // ==================== UI ====================

  return (
    <section className="w-full space-y-8">

      {/* ==================== Review Heading ==================== */}

      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-green-700">
          Customer Feedback
        </p>

        <h2 className="mt-2 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          Customer Reviews
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Honest opinions and experiences from our customers.
        </p>
      </div>

      {/* ==================== Rating Overview ==================== */}

      <div className="grid grid-cols-1 gap-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7 md:grid-cols-2">

        {/* Average Rating */}

        <div className="flex flex-col items-center justify-center border-b border-gray-100 pb-7 md:border-b-0 md:border-r md:pb-0">
          <p className="text-sm font-medium text-gray-500">
            Overall Rating
          </p>

          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-5xl font-bold tracking-tight text-gray-900">
              {averageRating.toFixed(1)}
            </span>

            <span className="text-lg text-gray-400">/5</span>
          </div>

          <div className="mt-3">
            <Stars
              value={Math.round(averageRating)}
              size="text-xl"
            />
          </div>

          <p className="mt-3 text-sm text-gray-500">
            Based on{" "}
            <span className="font-semibold text-gray-900">
              {totalReviews}
            </span>{" "}
            {totalReviews === 1 ? "review" : "reviews"}
          </p>
        </div>

        {/* Rating Breakdown */}

        <div className="flex flex-col justify-center space-y-4">
          <h3 className="text-sm font-semibold text-gray-900">
            Rating Breakdown
          </h3>

          {[5, 4, 3, 2, 1].map((star) => {
            const count = distribution[star];

            const percentage =
              totalReviews > 0
                ? (count / totalReviews) * 100
                : 0;

            return (
              <div
                key={star}
                className="flex items-center gap-3"
              >
                <span className="w-10 shrink-0 text-sm font-medium text-gray-600">
                  {star} ★
                </span>

                <div
                  className="h-2.5 flex-1 overflow-hidden rounded-full bg-gray-100"
                  role="progressbar"
                  aria-valuenow={Math.round(percentage)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${star} star ratings`}
                >
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-500"
                    style={{
                      width: `${percentage}%`,
                    }}
                  />
                </div>

                <span className="w-7 text-right text-xs font-medium tabular-nums text-gray-500">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ==================== Write Review ==================== */}

      {token ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">

          <div>
            <h3 className="text-lg font-bold text-gray-900">
              Write a Review
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Share your experience with this product.
            </p>
          </div>

          <form onSubmit={handleAddReview} className="mt-6">

            {/* Rating */}

            <div className="mb-5">
              <label className="mb-3 block text-sm font-semibold text-gray-700">
                Your Rating
              </label>

              <div className="flex flex-wrap items-center gap-3">
                <Stars
                  value={rating}
                  interactive
                  onChange={setRating}
                  size="text-2xl"
                />

                <span className="text-sm font-medium text-gray-500">
                  {rating} out of 5
                </span>
              </div>
            </div>

            {/* Comment */}

            <div>
              <label
                htmlFor="review-comment"
                className="mb-2 block text-sm font-semibold text-gray-700"
              >
                Your Review
              </label>

              <textarea
                id="review-comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="What did you think about this product?"
                rows={5}
                maxLength={2000}
                required
                className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-green-600 focus:bg-white focus:ring-4 focus:ring-green-600/10"
              />

              <p className="mt-2 text-right text-xs text-gray-400">
                {comment.length}/2000 characters
              </p>
            </div>

            {/* Submit */}

            <button
              type="submit"
              disabled={submitting || !comment.trim()}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gray-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
            >
              {submitting ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Submitting...
                </>
              ) : (
                "Submit Review"
              )}
            </button>
          </form>
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 text-center">
          <h3 className="font-semibold text-gray-900">
            Have something to share?
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Please login to write a review and share your experience.
          </p>
        </div>
      )}

      {/* ==================== Customer Reviews List ==================== */}

      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-gray-900">
            Customer Feedback
          </h3>

          <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
            {totalReviews} {totalReviews === 1 ? "Review" : "Reviews"}
          </span>
        </div>

        {/* Loading */}

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-2xl border border-gray-200 p-5"
              >
                <div className="flex items-center gap-3">
                  <div className="h-11 w-11 rounded-full bg-gray-200" />

                  <div className="flex-1 space-y-2">
                    <div className="h-3 w-32 rounded bg-gray-200" />
                    <div className="h-3 w-20 rounded bg-gray-100" />
                  </div>
                </div>

                <div className="mt-5 h-3 w-full rounded bg-gray-100" />
                <div className="mt-2 h-3 w-3/4 rounded bg-gray-100" />
              </div>
            ))}
          </div>
        ) : reviews.length === 0 ? (

          /* Empty State */

          <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-5 py-12 text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl shadow-sm">
              ★
            </div>

            <h3 className="mt-4 font-semibold text-gray-900">
              No reviews yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Be the first customer to share your experience.
            </p>
          </div>
        ) : (

          /* Review Cards */

          <div className="space-y-4">
            {reviews.map((review) => {
              const isOwner = isReviewOwner(review);
              const isEditing = editingReviewId === review._id;

              const firstName =
                review.userId?.firstName || "Customer";

              const lastName =
                review.userId?.lastName || "";

              const fullName = `${firstName} ${lastName}`.trim();

              const initial = firstName.charAt(0).toUpperCase();

              return (
                <article
                  key={review._id}
                  className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
                >
                  {/* Customer Information */}

                  <div className="flex flex-wrap items-start justify-between gap-4">

                    <div className="flex min-w-0 items-center gap-3">

                      {review.userId?.profilePic ? (
                        <img
                          src={review.userId.profilePic}
                          alt={fullName}
                          className="h-12 w-12 shrink-0 rounded-full border border-gray-100 object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-green-50 text-lg font-bold text-green-700">
                          {initial}
                        </div>
                      )}

                      <div className="min-w-0">
                        <h4 className="truncate text-sm font-bold text-gray-900">
                          {fullName}
                        </h4>

                        <p className="mt-1 text-xs text-gray-400">
                          {formatDate(review.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <Stars
                        value={Number(review.rating)}
                        size="text-base"
                      />

                      {isOwner && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(review)}
                            disabled={deletingReviewId === review._id}
                            className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteReview(review._id)}
                            disabled={deletingReviewId === review._id}
                            className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            {deletingReviewId === review._id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Verified Purchase */}

                  {review.verifiedPurchase && (
                    <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                      <span>✓</span>
                      Verified Purchase
                    </div>
                  )}

                  {/* Edit Form */}

                  {isEditing ? (
                    <div className="mt-5 rounded-xl bg-gray-50 p-4">

                      <h4 className="mb-4 text-sm font-semibold text-gray-900">
                        Edit Your Review
                      </h4>

                      <div className="mb-4">
                        <Stars
                          value={editRating}
                          interactive
                          onChange={setEditRating}
                          size="text-2xl"
                        />
                      </div>

                      <textarea
                        value={editComment}
                        onChange={(e) =>
                          setEditComment(e.target.value)
                        }
                        rows={4}
                        maxLength={2000}
                        className="w-full resize-y rounded-xl border border-gray-200 bg-white p-3 text-sm outline-none transition focus:border-green-600 focus:ring-4 focus:ring-green-600/10"
                      />

                      <div className="mt-4 flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateReview(review._id)
                          }
                          disabled={updating || !editComment.trim()}
                          className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                        >
                          {updating ? "Saving..." : "Save Changes"}
                        </button>

                        <button
                          type="button"
                          onClick={cancelEdit}
                          disabled={updating}
                          className="rounded-lg border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-100"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (

                    /* Review Comment */

                    <p className="mt-5 whitespace-pre-line break-word text-sm leading-7 text-gray-600">
                      {review.comment}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default ReviewSection;
