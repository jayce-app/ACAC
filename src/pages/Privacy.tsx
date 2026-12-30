import { company } from "../data/content";
import "./Copyright.css";

const year = new Date().getFullYear();

export function Privacy() {
  return (
    <div className="copyright-page">
      <header className="page-hero">
        <div className="page-hero__inner">
          <p className="eyebrow">Legal</p>
          <h1>Privacy</h1>
          <p>How quote requests from this website are handled.</p>
        </div>
      </header>

      <section className="band band--copyright" aria-labelledby="privacy-title">
        <div className="band__inner copyright-doc reveal">
          <p className="copyright-doc__lead" id="privacy-title">
            Quote form privacy
          </p>

          <h2>What we collect</h2>
          <p>
            The quote form asks for your name, project town, phone number, email address, and a
            short description of the work. We use that information to respond to your request.
          </p>

          <h2>How it is sent</h2>
          <p>
            When you submit the form, the request is delivered to {company.email}. A form-delivery
            service transmits the message so it can reach the office inbox. We do not sell quote
            requests, and we do not use them for a public mailing list.
          </p>

          <h2>Spam protection</h2>
          <p>
            The form includes a hidden field and a short delay check to reduce automated spam. Those
            checks stay on this website and are not used to build a visitor profile.
          </p>

          <h2>How long we keep it</h2>
          <p>
            Quote details stay in the office email for as long as needed to discuss the project and
            keep ordinary business records.
          </p>

          <h2>Questions</h2>
          <p>
            To ask about a quote request, call{" "}
            <a href={company.phoneHref}>{company.phone}</a> or email{" "}
            <a href={company.emailHref}>{company.email}</a>.
          </p>

          <p className="copyright-doc__meta">
            {company.legal}
            <br />
            {company.address}, {company.city}
            <br />
            Last updated {year}
          </p>
        </div>
      </section>
    </div>
  );
}
