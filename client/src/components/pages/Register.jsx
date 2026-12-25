
import { useState } from "react";
import { Link } from "react-router-dom";

import AuthBrand from "../auth/AuthBrand";
import AuthForm from "../auth/AuthForm";
import { registerUser } from "../services/authService";

function Register() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleRegister = async (e) => {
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

      const data = await registerUser({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });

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
            <span className="eyebrow">GET STARTED</span>

            <h2>Create your account</h2>

            <p>
              Join CareerOS and take control of your career journey.
            </p>
          </div>

          {message && (
            <p className={`form-message ${messageType}`}>
              {message}
            </p>
          )}

          <AuthForm
            page="register"
            formData={formData}
            onChange={handleChange}
            onSubmit={handleRegister}
            loading={loading}
          />

          <p className="login-prompt">
            Already have an account?{" "}
            <Link to="/login">Sign in</Link>
          </p>

          <p className="terms">
            By continuing, you agree to our Terms of Service
            and Privacy Policy.
          </p>
        </div>
      </section>
    </main>
  );
}

export default Register;
