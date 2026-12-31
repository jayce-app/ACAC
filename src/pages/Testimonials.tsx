import { Link } from "react-router-dom";
import { approvedTestimonials } from "../data/testimonials";
import "./Testimonials.css";

function StarRating({ rating }: { rating: number }) {
  const filled = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <p className="testimonial-card__rating" aria-label={`Rated ${filled} out of 5`}>
      {Array.from({ length: 5 }, (_, index) => {
        const isFilled = index < filled;
        return (
          <svg
            key={index}
            className={isFilled ? "testimonial-star is-filled" : "testimonial-star"}
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path d="M12 2.6 14.7 8.4l6.4.7-4.8 4.3 1.4 6.3L12 16.8 6.3 19.7l1.4-6.3L2.9 9.1l6.4-.7L12 2.6Z" />
          </svg>
        );
      })}
    </p>
  );
}

export function Testimonials() {
  const items = approvedTestimonials();

  return (
    <div className="testimonials-page">
      <header className="page-hero">
        <div className="page-hero__inner">
          <p className="eyebrow">From customers</p>
          <h1>Testimonials</h1>
          <p>
            {items.length
              ? "Approved comments from customers who agreed to share them."
              : "Customer testimonials coming soon."}
          </p>
        </div>
      </header>

      <section className="band band--testimonials" aria-labelledby="testimonials-title">
        <div className="band__inner testimonials-wrap reveal">
          <h2 id="testimonials-title" className="sr-only">
            Customer testimonials
          </h2>

          {items.length ? (
            <ul className="testimonial-list">
              {items.map((item) => (
                <li key={`${item.firstName}-${item.town}-${item.quote.slice(0, 24)}`} className="testimonial-card">
                  {item.photo ? (
                    <img
                      className="testimonial-card__photo"
                      src={item.photo}
                      alt={`${item.firstName} project${item.projectType ? `: ${item.projectType}` : ""}`}
                    />
                  ) : null}
                  <blockquote>
                    {item.rating ? <StarRating rating={item.rating} /> : null}
                    <p>{item.quote}</p>
                    <footer>
                      {item.firstName}
                      {item.town ? ` · ${item.town}` : ""}
                      {item.projectType ? ` · ${item.projectType}` : ""}
                    </footer>
                  </blockquote>
                </li>
              ))}
            </ul>
          ) : (
            <div className="testimonials-empty">
              <p>Approved customer comments will appear here.</p>
              <Link to="/review" className="btn btn--primary">
                Leave a Review
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
