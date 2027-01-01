import { useRef, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { FollowProjects } from "../components/SocialLinks";
import { company } from "../data/content";
import { sendQuoteRequest } from "../lib/quoteForm";
import "./Contact.css";

export function Contact() {
  const startedAt = useRef(Date.now());
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setError("");

    const result = await sendQuoteRequest({
      name: String(data.get("name") ?? "").trim(),
      town: String(data.get("town") ?? "").trim(),
      phone: String(data.get("phone") ?? "").trim(),
      email: String(data.get("email") ?? "").trim(),
      details: String(data.get("details") ?? "").trim(),
      honey: String(data.get("company_website") ?? ""),
      startedAt: startedAt.current,
    });

    if (!result.ok) {
      setStatus("error");
      setError(result.message);
      return;
    }

    setStatus("sent");
    form.reset();
  }

  return (
    <div className="contact-page">
      <header className="page-hero">
        <div className="page-hero__inner">
          <p className="eyebrow">Request a quote</p>
          <h1>Contact</h1>
          <p>
            Call the office or fill out the form with your name, town, phone, email, and a quick
            description of what you are inquiring about.
          </p>
        </div>
      </header>

      <section className="band band--contact" aria-labelledby="contact-details-title">
        <div className="band__inner contact-layout reveal">
          <div className="contact-details">
            <h2 id="contact-details-title">Office</h2>
            <dl className="contact-dl">
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href={company.phoneHref}>{company.phone}</a>
                </dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={company.emailHref}>{company.email}</a>
                </dd>
              </div>
              <div>
                <dt>Address</dt>
                <dd>
                  {company.address}
                  <br />
                  {company.city}
                </dd>
              </div>
              <div>
                <dt>Hours</dt>
                <dd>
                  {company.hoursWeekday}
                  <br />
                  {company.hoursWeekend}
                </dd>
              </div>
              <div>
                <dt>Service area</dt>
                <dd>{company.serviceArea}</dd>
              </div>
            </dl>
          </div>

          <div className="contact-form-wrap">
            <h2>Quote request</h2>
            {status === "sent" ? (
              <p className="contact-success" role="status">
                Thanks — your quote request was sent to the office. For the fastest reply, call{" "}
                <a href={company.phoneHref}>{company.phone}</a> or email{" "}
                <a href={company.emailHref}>{company.email}</a>.
              </p>
            ) : (
              <form className="contact-form" onSubmit={(event) => void handleSubmit(event)}>
                <label>
                  Name
                  <input name="name" type="text" autoComplete="name" required />
                </label>
                <label>
                  Project town
                  <input
                    name="town"
                    type="text"
                    autoComplete="address-level2"
                    required
                    placeholder="Bellville, Brenham, Sealy…"
                  />
                </label>
                <label>
                  Phone
                  <input name="phone" type="tel" autoComplete="tel" required />
                </label>
                <label>
                  Email
                  <input name="email" type="email" autoComplete="email" required />
                </label>
                <label>
                  What are you inquiring about?
                  <textarea
                    name="details"
                    rows={5}
                    required
                    placeholder="Quick description of the project..."
                  />
                </label>
                <label className="contact-honey" aria-hidden="true">
                  Company website
                  <input name="company_website" type="text" tabIndex={-1} autoComplete="off" />
                </label>
                {status === "error" ? (
                  <p className="contact-error" role="alert">
                    {error}
                  </p>
                ) : null}
                <p className="contact-privacy">
                  We use these details only to reply about your project. See the{" "}
                  <Link to="/privacy">privacy policy</Link>.
                </p>
                <button type="submit" className="btn btn--primary" disabled={status === "sending"}>
                  {status === "sending" ? "Sending…" : "Submit quote request"}
                </button>
              </form>
            )}
          </div>
        </div>
        <div className="band__inner reveal">
          <FollowProjects />
        </div>
      </section>
    </div>
  );
}
