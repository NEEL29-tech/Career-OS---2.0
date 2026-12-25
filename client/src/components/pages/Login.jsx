
import { useState } from "react";
import { Link } from "react-router-dom";

import AuthBrand from "../auth/AuthBrand";
import AuthForm from "../auth/AuthForm";
import { loginUser } from "../services/authService";

function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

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

      const data = await loginUser({
        email: formData.email.trim(),
        password: formData.password,
      });

      setSession({
        accessToken: data.accessToken,
        user: data.user,
      });

      setMessage(`Welcome back, ${data.user.name}!`);
      setMessageType("success");

      setFormData({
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

  return (
    <main className="auth-page">
      <AuthBrand />

      <section className="auth-form-section">
        <div className="auth-form-container">
          <div className="mobile-logo">
            <span className="brand-icon">C</span>
            CareerOS
          </div>

          <div className="form-heading">
            <span className="eyebrow">WELCOME BACK</span>

            <h2>Sign in to CareerOS</h2>

            <p>
              Welcome back! Continue your career journey.
            </p>
          </div>

          {message && (
            <p className={`form-message ${messageType}`}>
              {message}
            </p>
          )}

          <AuthForm
            page="login"
            formData={formData}
            onChange={handleChange}
            onSubmit={handleLogin}
            loading={loading}
          />

          <p className="login-prompt">
            Don't have an account?{" "}
            <Link to="/register">Create account</Link>
          </p>

          <p className="terms">
            By continuing, you agree to our Terms of Service
            and Privacy Policy.
          </p>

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

export default Login;
