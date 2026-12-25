import { useState } from "react";
import "./App.css";

function App() {
  // Form state
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  // UI state
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState("register");

  // Authentication state
  const [session, setSession] = useState(null);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Handle registration
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (formData.name.trim().length < 2) {
      setMessage("Please enter a valid name.");
      setMessageType("error");
      return;
    }

    if (!formData.email.trim()) {
      setMessage("Please enter your email address.");
      setMessageType("error");
      return;
    }

    if (formData.password.length < 8) {
      setMessage("Password must be at least 8 characters.");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/v1/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim(),
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed.");
      }

      setMessage(data.message || "Registration successful.");
      setMessageType("success");

      setFormData({
        name: "",
        email: "",
        password: "",
      });
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  // Handle login
  const handleLogin = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (!formData.email.trim()) {
      setMessage("Please enter your email address.");
      setMessageType("error");
      return;
    }

    if (!formData.password) {
      setMessage("Please enter your password.");
      setMessageType("error");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/v1/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            email: formData.email.trim(),
            password: formData.password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed.");
      }

      // Store access token and user in React memory
      setSession({
        accessToken: data.accessToken,
        user: data.user,
      });

      setMessage(
        `Welcome back, ${data.user.name}!`
      );
      setMessageType("success");

      setFormData({
        name: "",
        email: "",
        password: "",
      });
    } catch (error) {
      setMessage(error.message || "Something went wrong.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  // Switch between registration and login
  const handlePageSwitch = (e) => {
    e.preventDefault();

    setPage(page === "register" ? "login" : "register");

    setMessage("");
    setMessageType("");

    setFormData({
      name: "",
      email: "",
      password: "",
    });
  };

  return (
    <main className="auth-page">
      {/* Branding Section */}
      <section className="auth-brand">
        <div className="brand-logo">
          <span className="brand-icon">C</span>
          <span>CareerOS</span>
        </div>

        <div className="brand-content">
          <span className="eyebrow">
            YOUR CAREER. YOUR FUTURE.
          </span>

          <h1>
            Build your future.
            <br />
            <span>One step at a time.</span>
          </h1>

          <p>
            Your journey towards professional excellence starts here.
            Learn, practice, grow and prepare for your dream career.
          </p>
        </div>

        <div className="brand-footer">
          © 2026 CareerOS. All rights reserved.
        </div>
      </section>

      {/* Authentication Section */}
      <section className="auth-form-section">
        <div className="auth-form-container">

          <div className="mobile-logo">
            <span className="brand-icon">C</span>
            CareerOS
          </div>

          {/* Dynamic Heading */}
          <div className="form-heading">
            <span className="eyebrow">
              {page === "register" ? "GET STARTED" : "WELCOME BACK"}
            </span>

            <h2>
              {page === "register"
                ? "Create your account"
                : "Sign in to CareerOS"}
            </h2>

            <p>
              {page === "register"
                ? "Join CareerOS and take control of your career journey."
                : "Welcome back! Continue your career journey."}
            </p>
          </div>

          {/* Success / Error Message */}
          {message && (
            <p className={`form-message ${messageType}`}>
              {message}
            </p>
          )}

          {/* Authentication Form */}
          <form
            className="register-form"
            onSubmit={
              page === "register"
                ? handleSubmit
                : handleLogin
            }
          >
            {/* Name Field - Registration Only */}
            {page === "register" && (
              <div className="form-group">
                <label htmlFor="name">Full name</label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
            )}

            {/* Email Field */}
            <div className="form-group">
              <label htmlFor="email">
                Email address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            {/* Password Field */}
            <div className="form-group">
              <label htmlFor="password">
                Password
              </label>

              <input
                id="password"
                name="password"
                type="password"
                placeholder={
                  page === "register"
                    ? "Create a password"
                    : "Enter your password"
                }
                value={formData.password}
                onChange={handleChange}
                minLength={
                  page === "register" ? 8 : undefined
                }
                required
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="primary-button"
              disabled={loading}
            >
              {loading
                ? page === "register"
                  ? "Creating account..."
                  : "Signing in..."
                : page === "register"
                  ? "Create account"
                  : "Sign in"}

              <span>→</span>
            </button>
          </form>

          {/* Page Switching */}
          <p className="login-prompt">
            {page === "register"
              ? "Already have an account?"
              : "Don't have an account?"}{" "}

            <a
              href="#"
              onClick={handlePageSwitch}
            >
              {page === "register"
                ? "Sign in"
                : "Create account"}
            </a>
          </p>

          <p className="terms">
            By continuing, you agree to our Terms of Service
            and Privacy Policy.
          </p>

          {/* Temporary login confirmation */}
          {session && (
            <p className="form-message success">
              Signed in as {session.user.email}
            </p>
          )}

        </div>
      </section>
    </main>
  );
}

export default App;