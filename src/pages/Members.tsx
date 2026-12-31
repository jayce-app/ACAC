import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { Disclaimer } from "../components/Disclaimer";
import "./Members.css";
import "../components/Disclaimer.css";

export function Members() {
  const { approvedMembers } = useAuth();

  return (
    <div className="members-page">
      <section className="members-hero">
        <div className="members-hero__inner">
          <p className="eyebrow">Public directory</p>
          <h1>Our members</h1>
          <p>
            Professionals vetted through our system appear here so customers and contractors can
            connect. Listing does not mean ACAC warranties or guarantees their work.
          </p>
        </div>
      </section>

      <section className="members-list">
        <div className="members-list__inner">
          <Disclaimer compact />

          <div className="members-toolbar">
            <div>
              <p className="members-toolbar__kicker">Austin County roster</p>
              <h2>
                {approvedMembers.length === 0
                  ? "Vetted contractors"
                  : `${approvedMembers.length} listed ${approvedMembers.length === 1 ? "member" : "members"}`}
              </h2>
            </div>
            {approvedMembers.length > 0 ? (
              <Link to="/apply" className="btn btn--ghost-dark">
                Apply for membership
              </Link>
            ) : null}
          </div>

          {approvedMembers.length === 0 ? (
            <div className="members-empty">
              <p className="members-empty__label">Directory</p>
              <h2>Member list coming soon</h2>
              <p>
                We are building our roster of vetted contractors. If you are a professional ready to
                be listed, apply for membership.
              </p>
              <Link to="/apply" className="btn btn--primary">
                Apply for membership
              </Link>
            </div>
          ) : (
            <ul className="member-directory">
              {approvedMembers.map((m) => (
                <li key={m.email} className="member-card">
                  <p className="member-card__trade">{m.trade}</p>
                  <h2>{m.company}</h2>
                  <p className="member-card__name">{m.name}</p>
                  {m.serviceArea ? (
                    <p className="member-card__area">{m.serviceArea}</p>
                  ) : null}
                  {m.phone ? (
                    <a className="member-card__phone" href={`tel:${m.phone.replace(/\D/g, "")}`}>
                      {m.phone}
                    </a>
                  ) : (
                    <p className="member-card__phone member-card__phone--muted">Phone on request</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
