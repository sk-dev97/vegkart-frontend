
import { Link } from "react-router-dom";
import {
  Leaf,
  MapPin,
  Phone,
  Mail,
  ArrowUpRight,
} from "lucide-react";

const companyLinks = [
  { label: "About VegKart", href: "#about-us" },
  { label: "Our Commitment to Freshness", href: "#freshness" },
  { label: "Privacy Policy", href: "#privacy-policy" },
  { label: "Terms and Conditions", href: "#terms" },
  { label: "Careers", href: "mailto:careers@vegkart.online" },
];

const helpLinks = [
  { label: "FAQs", href: "#faqs" },
  { label: "Contact Us", href: "mailto:hello@vegkart.online" },
  { label: "Delivery Information", href: "#delivery" },
  { label: "Returns and Refunds", href: "#returns" },
  { label: "Vendor Connect", href: "mailto:vendors@vegkart.online" },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer-main">
        {/* Brand and contact details */}
        <div className="footer-brand-column">
          <Link to="/" className="footer-brand">
            <span className="footer-logo-icon">
              <Leaf size={25} />
            </span>
            <span>VegKart</span>
          </Link>

          <p className="footer-description">
            Fresh vegetables and fruits for your everyday meals.
            Bringing a convenient shopping experience from our market
            to your home.
          </p>

          <div className="footer-contact-list">
            <div className="footer-contact-item">
              <MapPin size={18} />
              <span>Ayappakkam, Chennai, Tamil Nadu, India</span>
            </div>

            <a
              className="footer-contact-item"
              href="mailto:hello@vegkart.online"
            >
              <Mail size={18} />
              <span>hello@vegkart.online</span>
            </a>

            {/* Replace this with your actual shop phone number */}
            <div className="footer-contact-item">
              <Phone size={18} />
              <span>Contact our shop for assistance</span>
            </div>
          </div>
        </div>

        {/* Company links */}
        <div className="footer-links-column">
          <h3>VegKart</h3>
          <ul>
            {companyLinks.map((item) => (
              <li key={item.label}>
                <a href={item.href}>
                  {item.label}
                  <ArrowUpRight size={13} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Shopping links */}
        <div className="footer-links-column">
          <h3>Shop</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/vegetables">Fresh Vegetables</Link></li>
            <li><Link to="/fruits">Fresh Fruits</Link></li>
            <li><Link to="/cart">Shopping Cart</Link></li>
            <li><Link to="/login">Sign Up / Login</Link></li>
          </ul>
        </div>

        {/* Help links */}
        <div className="footer-links-column">
          <h3>Help & Support</h3>
          <ul>
            {helpLinks.map((item) => (
              <li key={item.label}>
                <a href={item.href}>
                  {item.label}
                  <ArrowUpRight size={13} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        {/* Google map */}
        <div className="footer-map-column">
          <h3>
            <MapPin size={19} />
            Find Our Location
          </h3>

          <p>Visit us around Ayappakkam, Chennai.</p>

          <div className="footer-map">
            <iframe
              title="Map of Ayappakkam, Chennai"
              src="https://maps.google.com/maps?q=Ayappakkam%2C%20Chennai%2C%20Tamil%20Nadu&t=&z=13&ie=UTF8&iwloc=&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>

          <a
            className="footer-map-link"
            href="https://www.google.com/maps/search/?api=1&query=Ayappakkam%2C+Chennai%2C+Tamil+Nadu"
            target="_blank"
            rel="noreferrer"
          >
            Open in Google Maps <ArrowUpRight size={15} />
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-content">
          <p>© {currentYear} VegKart. All rights reserved.</p>
          <p>Fresh choices, happier homes. <Leaf size={15} /></p>
        </div>
      </div>
    </footer>
  );
}
