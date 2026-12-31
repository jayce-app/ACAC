import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { approvedTestimonials, type Testimonial } from "../data/testimonials";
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

function photoAltText(item: Testimonial) {
  return (
    item.photoAlt?.trim() ||
    `${item.firstName} project${item.projectType ? `: ${item.projectType}` : ""}`
  );
}

export function Testimonials() {
  const items = approvedTestimonials();
  const [activePhoto, setActivePhoto] = useState<Testimonial | null>(null);

  useEffect(() => {
    if (!activePhoto) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActivePhoto(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePhoto]);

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
              {items.map((item) => {
                const alt = photoAltText(item);
                return (
                  <li
                    key={`${item.firstName}-${item.town}-${item.quote.slice(0, 24)}`}
                    className={item.photo ? "testimonial-card has-photo" : "testimonial-card"}
                  >
                    {item.photo ? (
                      <button
                        type="button"
                        className="testimonial-card__photo-btn"
                        aria-label={`View photo larger: ${alt}`}
                        onClick={() => setActivePhoto(item)}
                      >
                        <img className="testimonial-card__photo" src={item.photo} alt={alt} />
                      </button>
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
                );
              })}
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

      {activePhoto?.photo ? (
        <div
          className="testimonial-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={photoAltText(activePhoto)}
          onClick={() => setActivePhoto(null)}
        >
          <button
            type="button"
            className="testimonial-lightbox__close"
            aria-label="Close"
            onClick={() => setActivePhoto(null)}
          >
            Close
          </button>
          <figure
            className="testimonial-lightbox__figure"
            onClick={(event) => event.stopPropagation()}
          >
            <img src={activePhoto.photo} alt={photoAltText(activePhoto)} />
          </figure>
        </div>
      ) : null}
    </div>
  );
}
