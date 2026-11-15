
import { Link } from "react-router-dom";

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
    { label: "How It Works", href: "/#how-it-works" },
    { label: "Product collections", href: "/#categories" },
    { label: "Support", href: "mailto:hello@reviewmyprofile.com" },
  ],
};

function FooterLink({ href, children, ...props }) {
  if (href.startsWith("mailto:")) {
    return <a href={href} {...props}>{children}</a>;
  }
  return <Link to={href} {...props}>{children}</Link>;
}

export default function Footer() {
  return (
    <footer className="bg-[#202724] text-white">
      <div className="mx-auto max-w-[1240px] px-5 pt-16 sm:px-8 sm:pt-20">

        {/* Main Footer */}
        <div className="grid gap-12 border-b border-white/10 pb-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr]">

          {/* Brand */}
          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F0EB] font-extrabold text-brand">
                R
              </span>
              <span className="text-xl font-extrabold tracking-tight">
                Review<span className="text-[#B9CBBE]">MyProfile</span>
              </span>
            </Link>

            <p className="mt-6 max-w-xs text-sm leading-7 text-white/55">
              Smarter digital experiences for businesses and professionals.
              Make every connection count.
            </p>

            <a
              href="mailto:hello@reviewmyprofile.com"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#B9CBBE] transition hover:text-white"
            >
              Get in touch
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          {/* Navigation */}
          {Object.entries(footerLinks).map(([heading, links]) => (
            <div key={heading}>
              <h3 className="text-xs font-extrabold uppercase tracking-[0.16em] text-white">
                {heading}
              </h3>

              <ul className="mt-7 space-y-4">
                {links.map((link) => (
                  <li key={link.label}>
                    <FooterLink
                      href={link.href}
                      className="text-sm text-white/55 transition-colors hover:text-white"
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
        <div className="flex flex-col gap-5 py-7 sm:flex-row sm:items-center sm:justify-between">

          <p className="text-xs text-white/40">
            © {new Date().getFullYear()} ReviewMyProfile. All rights reserved.
          </p>

          <div className="flex flex-wrap gap-6">
            <span className="text-xs text-white/45">Privacy and terms will be available before checkout.</span>
          </div>

          <p className="text-xs text-white/40">
            Designed for better connections.
          </p>
        </div>

      </div>
    </footer>
  );
}
