export const starText = (n: number) => "★".repeat(n) + "☆".repeat(5 - n);

export default function Stars({ rating, reviews }: { rating: number; reviews?: number }) {
  return (
    <div className="stars">
      <b aria-label={`${rating} out of 5 stars`}>{starText(rating)}</b>
      {reviews !== undefined ? `(${reviews})` : null}
    </div>
  );
}
