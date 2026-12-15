
import { Link } from "react-router-dom";
import "./Footer.css";
import blinqLogo from "../../assets/Blinq_Logo_Pack/04_Favicon_and_Social/blinq-icon-1024px.png";

const footerLinks = {
  Products: [
    { label: "Google Review Cards", href: "/#shop" },
    { label: "Business Cards", href: "/#categories" },
    { label: "Personal & Creator Cards", href: "/#categories" },
    { label: "Safety Tags", href: "/#categories" },
  ],
  Company: [
    { label: "Shop all cards", href: "/#categories" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "Get in touch", href: "/#contact" },
  ],
  Resources: [
    { label: "Blinq Journal", href: "/blogs" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "Product collections", href: "/#categories" },
    { label: "Support", href: "mailto:hello@blinq.com" },
  ],
};

function FooterLink({ href, children, ...props }) {
  if (href.startsWith("mailto:")) {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  }

  return (
    <Link to={href} {...props}>
      {children}
    </Link>
  );
}

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="blinq-footer">
      <div className="blinq-footer__container">

        {/* Main Footer */}
        <div className="blinq-footer__main">

          {/* Brand */}
          <div className="blinq-footer__brand-column">
            <Link to="/" className="blinq-footer__brand">
              <img
                src={blinqLogo}
                alt="Blinq"
                className="blinq-footer__logo"
              />
            </Link>

            <p className="blinq-footer__description">
              Smarter digital experiences for businesses and professionals.
              Make every connection count.
            </p>

            <a
              href="mailto:hello@blinq.com"
              className="blinq-footer__contact-link"
            >
              Get in touch
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          {/* Footer Navigation */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div className="blinq-footer__column" key={heading}>
              <h3>{heading}</h3>

              <ul>
                {links.map((link) => (
                  <li key={link.label}>
                    <FooterLink
                      href={link.href}
                      className="blinq-footer__link"
                    >
                      {link.label}
                    </FooterLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Footer */}
        <div className="blinq-footer__bottom">
          <p>
            © {currentYear} Blinq. All rights reserved.
          </p>

          <p className="blinq-footer__legal">
            Privacy and terms will be available before checkout.
          </p>

          <p className="blinq-footer__tagline">
            Designed for better connections.
          </p>
        </div>

      </div>
    </footer>
  );
}
