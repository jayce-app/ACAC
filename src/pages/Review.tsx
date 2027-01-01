import { useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { SocialLinks } from "../components/SocialLinks";
import { company } from "../data/content";
import {
  GOOGLE_REVIEW_URL,
  ratingQuestions,
  sendReview,
  type RatingKey,
} from "../lib/reviewForm";
import "./Review.css";

const emptyRatings: Record<RatingKey, string> = {
  overall: "",
  quality: "",
  schedule: "",
  communication: "",
  recommend: "",
};

export function Review() {
  const startedAt = useRef(Date.now());
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [project, setProject] = useState("");
  const [ratings, setRatings] = useState(emptyRatings);
  const [best, setBest] = useState("");
  const [improve, setImprove] = useState("");
  const [comments, setComments] = useState("");
  const [shareConsent, setShareConsent] = useState(false);
  const [honey, setHoney] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");

    const result = await sendReview({
      name: name.trim(),
      email: email.trim(),
      project: project.trim(),
      ratings,
      best: best.trim(),
      improve: improve.trim(),
      comments: comments.trim(),
      shareConsent,
      honey,
      startedAt: startedAt.current,
    });

    if (!result.ok) {
      setStatus("error");
      setError(result.message);
      return;
    }

    setStatus("sent");
  }

  return (
    <div className="review-page">
      <header className="page-hero">
        <div className="page-hero__inner">
          <p className="eyebrow">Customer feedback</p>
          <h1>How did we do?</h1>
          <p>
            Thank you for choosing TX Ropers Construction. We value your honest feedback about your
            experience.
          </p>
        </div>
      </header>

      <section className="band band--review" aria-labelledby="review-form-title">
        <div className="band__inner review-wrap reveal">
          {status === "sent" ? (
            <div className="review-thanks" role="status">
              <h2 id="review-form-title">Thank you</h2>
              <p>
                Your review was sent to the office. We read every response. If you want to share
                feedback publicly, you can also leave a Google review.
              </p>
              <a
                className="btn btn--primary"
                href={GOOGLE_REVIEW_URL}
                target="_blank"
                rel="noreferrer"
              >
                Leave a Google review
              </a>
              <p className="review-follow">
                Thanks! Follow us on Facebook and Instagram to see your project and others like it.
              </p>
              <SocialLinks />
            </div>
          ) : (
            <form className="review-form" onSubmit={(event) => void handleSubmit(event)}>
              <h2 id="review-form-title">Rate your experience</h2>
              <p className="review-scale">
                1 = Very poor · 3 = Average · 5 = Excellent
              </p>

              <div className="review-grid">
                <label>
                  Your name
                  <input
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                  />
                </label>
                <label>
                  Project name / location
                  <input
                    name="project"
                    type="text"
                    value={project}
                    onChange={(event) => setProject(event.target.value)}
                  />
                </label>
              </div>

              <label>
                Email for follow-up <span className="review-optional">(optional)</span>
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>

              <div className="review-ratings">
                <p className="review-ratings__hint">Select one rating for each question</p>
                {ratingQuestions.map((question) => (
                  <fieldset key={question.key} className="review-rating">
                    <legend>{question.label}</legend>
                    <div className="review-rating__choices">
                      {["1", "2", "3", "4", "5"].map((value) => (
                        <label key={value} className="review-rating__choice">
                          <input
                            type="radio"
                            name={question.key}
                            value={value}
                            required
                            checked={ratings[question.key] === value}
                            onChange={() =>
                              setRatings((current) => ({ ...current, [question.key]: value }))
                            }
                          />
                          <span>{value}</span>
                        </label>
                      ))}
                    </div>
                  </fieldset>
                ))}
                <p className="review-scale">
                  For the recommendation question, 1 = Never and 5 = Any time I can.
                </p>
              </div>

              <div className="review-grid">
                <label>
                  What did we do best?
                  <textarea
                    name="best"
                    rows={4}
                    value={best}
                    onChange={(event) => setBest(event.target.value)}
                  />
                </label>
                <label>
                  What should we improve?
                  <textarea
                    name="improve"
                    rows={4}
                    value={improve}
                    onChange={(event) => setImprove(event.target.value)}
                  />
                </label>
              </div>

              <label>
                Any other comments?
                <textarea
                  name="comments"
                  rows={4}
                  value={comments}
                  onChange={(event) => setComments(event.target.value)}
                />
              </label>

              <label className="review-consent">
                <input
                  type="checkbox"
                  name="share"
                  checked={shareConsent}
                  onChange={(event) => setShareConsent(event.target.checked)}
                />
                <span>
                  Yes, TX Ropers Construction may share my comments on its website and social media.
                  <small>
                    Optional. If you leave this unchecked, we won’t publish your comments from this
                    form.
                  </small>
                </span>
              </label>

              <label className="review-honey" aria-hidden="true">
                Company website
                <input
                  name="company_website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honey}
                  onChange={(event) => setHoney(event.target.value)}
                />
              </label>

              {status === "error" ? (
                <p className="review-error" role="alert">
                  {error}
                </p>
              ) : null}

              <p className="review-privacy">
                Your answers go only to the office. See the <Link to="/privacy">privacy policy</Link>.
              </p>

              <button type="submit" className="btn btn--primary" disabled={status === "sending"}>
                {status === "sending" ? "Sending…" : "Submit review"}
              </button>
              <p className="review-call">
                Prefer to talk? Call{" "}
                <a href={company.phoneHref}>{company.phone}</a>.
              </p>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
