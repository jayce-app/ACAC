import { reviewsConfig } from "../data/reviews";
import "./ReviewsSection.css";

export function ReviewsSection() {
  if (!reviewsConfig.items.length) return null;

  return (
    <section className="band band--reviews" aria-labelledby="reviews-title">
      <div className="band__inner reveal">
        <p className="eyebrow">From customers</p>
        <h2 id="reviews-title">Reviews</h2>
        <ul className="review-list">
          {reviewsConfig.items.map((review) => (
            <li key={`${review.name}-${review.quote.slice(0, 24)}`} className="review-card">
              <blockquote>
                <p>{review.quote}</p>
                <footer>
                  {review.name}
                  {review.source ? ` · ${review.source}` : ""}
                </footer>
              </blockquote>
            </li>
          ))}
        </ul>
        {reviewsConfig.googleReviewsUrl ? (
          <p className="reviews-google">
            <a href={reviewsConfig.googleReviewsUrl} target="_blank" rel="noreferrer">
              Read Google reviews
            </a>
          </p>
        ) : null}
      </div>
    </section>
  );
}
