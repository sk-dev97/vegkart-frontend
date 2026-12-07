
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main className="container page-content not-found">
      <h1>404 - Page not found</h1>
      <p>Sorry, we couldn't find that page.</p>
      <Link to="/" className="button button-primary">
        Return Home
      </Link>
    </main>
  );
}
