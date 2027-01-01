import { company } from "../data/content";
import "./SocialLinks.css";

type SocialLinksProps = {
  tone?: "light" | "dark";
};

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M14.2 8.4V6.7c0-.7.5-1.2 1.2-1.2h1.5V3h-2.4c-2.4 0-4 1.6-4 4v1.4H8.5v2.8h2v8.8h3.2v-8.8h2.3l.4-2.8h-2.2Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M8.2 3.5h7.6A4.7 4.7 0 0 1 20.5 8.2v7.6a4.7 4.7 0 0 1-4.7 4.7H8.2A4.7 4.7 0 0 1 3.5 15.8V8.2A4.7 4.7 0 0 1 8.2 3.5Zm0 1.8A2.9 2.9 0 0 0 5.3 8.2v7.6a2.9 2.9 0 0 0 2.9 2.9h7.6a2.9 2.9 0 0 0 2.9-2.9V8.2a2.9 2.9 0 0 0-2.9-2.9H8.2Zm8.15 1.35a1.05 1.05 0 1 1 0 2.1 1.05 1.05 0 0 1 0-2.1ZM12 8.15A3.85 3.85 0 1 1 8.15 12 3.85 3.85 0 0 1 12 8.15Zm0 1.8A2.05 2.05 0 1 0 14.05 12 2.05 2.05 0 0 0 12 9.95Z" />
    </svg>
  );
}

export function SocialLinks({ tone = "light" }: SocialLinksProps) {
  return (
    <div className={`social-links social-links--${tone}`}>
      <a
        className="social-links__item"
        href={company.facebook}
        target="_blank"
        rel="noreferrer"
        aria-label="Follow TX Ropers Construction on Facebook"
      >
        <span className="social-links__icon">
          <FacebookIcon />
        </span>
        Facebook
      </a>
      <a
        className="social-links__item"
        href={company.instagram}
        target="_blank"
        rel="noreferrer"
        aria-label="Follow TX Ropers Construction on Instagram"
      >
        <span className="social-links__icon">
          <InstagramIcon />
        </span>
        Instagram
      </a>
    </div>
  );
}

export function FollowProjects() {
  return (
    <section className="follow-projects" aria-labelledby="follow-projects-title">
      <h2 id="follow-projects-title">Follow our projects</h2>
      <p>See finished jobs and work in progress on Facebook and Instagram.</p>
      <SocialLinks />
    </section>
  );
}
