import { Link } from "react-router-dom";
import { approvedTestimonials } from "../data/testimonials";
import "./Testimonials.css";

export function Testimonials() {
  const items = approvedTestimonials();

  return (
    <div className="testimonials-page">
      <header className="page-hero">
        <div className="page-hero__inner">
          <p className="eyebrow">From customers</p>
          <h1>Testimonials</h1>
          <p>Customer testimonials coming soon.</p>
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
