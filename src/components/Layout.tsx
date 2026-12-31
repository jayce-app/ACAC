import { NavLink } from "react-router-dom";
import { BrandLogo } from "./BrandLogo";
import { company } from "../data/content";
import "./Layout.css";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/services", label: "Services" },
  { to: "/projects", label: "Projects" },
  { to: "/about", label: "About" },
  { to: "/testimonials", label: "Testimonials" },
  { to: "/contact", label: "Contact" },
  { to: "/review", label: "Leave a Review" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="site-header">
        <div className="site-header__inner">
          <NavLink to="/" className="brand-mark" aria-label={`${company.name} home`}>
            <BrandLogo className="brand-mark__logo" alt={company.name} />
          </NavLink>

          <nav className="site-nav" aria-label="Primary">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  isActive ? "site-nav__link is-active" : "site-nav__link"
                }
              >
                {link.label}
              </NavLink>
            ))}
            <a href={company.phoneHref} className="site-nav__cta">
              Call now
            </a>
          </nav>
        </div>
      </header>

      <main className="site-main">{children}</main>

      <footer className="site-footer">
        <div className="site-footer__inner">
          <div>
            <BrandLogo className="site-footer__logo" alt={company.legal} />
            <p className="site-footer__tag">
              Custom residential and commercial construction — Bellville, Southeast Texas.
            </p>
            <p className="site-footer__meta">
              {company.address}, {company.city}
              <br />
              <a href={company.phoneHref}>{company.phone}</a>
              {" · "}
              <a href={company.emailHref}>{company.email}</a>
              <br />
              {company.hours}
              <br />
              <a href={company.facebook} target="_blank" rel="noreferrer">
                Facebook
              </a>
              {" · "}
              <a
                href={company.instagram}
                target="_blank"
                rel="noreferrer"
                aria-label="TX Ropers Construction on Instagram"
              >
                Instagram
              </a>
            </p>
          </div>
          <div className="site-footer__links">
            <NavLink to="/services">Services</NavLink>
            <NavLink to="/projects">Projects</NavLink>
            <NavLink to="/about">About</NavLink>
            <NavLink to="/contact">Contact</NavLink>
            <NavLink to="/southeast-texas-construction">Service area resources</NavLink>
            <NavLink to="/privacy">Privacy</NavLink>
            <NavLink to="/copyright">Copyright</NavLink>
          </div>
        </div>
        <p className="site-footer__crawl">
          <NavLink to="/copyright">© {new Date().getFullYear()} {company.legal}. All rights reserved.</NavLink>
          {" · "}
          <a href="/southeast-texas-construction">Southeast Texas construction resources</a>
          {" · "}
          <NavLink to="/privacy">Privacy</NavLink>
        </p>
      </footer>
    </>
  );
}
