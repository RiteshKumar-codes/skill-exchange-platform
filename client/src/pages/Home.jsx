
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <section className="home-page">
      <div className="hero-grid">
        <div className="hero-copy">
          <span className="eyebrow">Learn together. Grow together.</span>
          <h1>Turn what you know into what someone else can become.</h1>
          <p>
            Connect with people in your community, exchange practical skills,
            and build meaningful learning relationships.
          </p>
          <div className="hero-actions">
            {isAuthenticated ? (
              <>
                <Link className="button button-primary" to="/search">
                  Discover people
                </Link>
                <Link className="button button-secondary" to="/sessions">
                  View sessions
                </Link>
              </>
            ) : (
              <>
                <Link className="button button-primary" to="/register">
                  Start exchanging
                </Link>
                <Link className="button button-secondary" to="/login">
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="hero-panel" aria-label="Skill exchange overview">
          <div className="hero-panel-header">
            <div>
              <span className="panel-label">Community exchange</span>
              <strong>What people are learning</strong>
            </div>
            <span className="live-status"><span /> Active</span>
          </div>
          <div className="skill-list">
            <div className="skill-row">
              <span className="skill-icon">JS</span>
              <div><strong>JavaScript</strong><small>Web development</small></div>
              <span className="skill-change">Teach</span>
            </div>
            <div className="skill-row">
              <span className="skill-icon violet">UX</span>
              <div><strong>UI/UX Design</strong><small>Product design</small></div>
              <span className="skill-change">Learn</span>
            </div>
            <div className="skill-row">
              <span className="skill-icon amber">PY</span>
              <div><strong>Python</strong><small>Automation</small></div>
              <span className="skill-change">Exchange</span>
            </div>
          </div>
        </div>
      </div>

      <div className="feature-grid">
        <article>
          <span className="feature-number">01</span>
          <h2>Discover</h2>
          <p>Search people by skills, interests, and location.</p>
        </article>
        <article>
          <span className="feature-number">02</span>
          <h2>Connect</h2>
          <p>Start a conversation and plan a session that works for both.</p>
        </article>
        <article>
          <span className="feature-number">03</span>
          <h2>Grow</h2>
          <p>Share knowledge, complete sessions, and build trust.</p>
        </article>
      </div>
    </section>
  )
}

export default Home;