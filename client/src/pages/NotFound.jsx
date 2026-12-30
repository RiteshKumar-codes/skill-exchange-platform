import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <section className="empty-state not-found">
      <span className="empty-code">404</span>
      <h1>Page not found</h1>
      <p>The page you’re looking for doesn’t exist or has moved.</p>
      <Link className="button button-primary" to="/">
        Back to home
      </Link>
    </section>
  )
}

export default NotFound;