
import AuthInput from "./AuthInput";

function AuthForm({
  page,
  formData,
  onChange,
  onSubmit,
  loading,
}) {
  const isRegister = page === "register";

  return (
    <form className="register-form" onSubmit={onSubmit}>
      {isRegister && (
        <AuthInput
          id="name"
          label="Full name"
          name="name"
          type="text"
          placeholder="Enter your full name"
          value={formData.name}
          onChange={onChange}
          minLength={2}
        />
      )}

      <AuthInput
        id="email"
        label="Email address"
        name="email"
        type="email"
        placeholder="you@example.com"
        value={formData.email}
        onChange={onChange}
      />

      <AuthInput
        id="password"
        label="Password"
        name="password"
        type="password"
        placeholder={
          isRegister
            ? "Create a password"
            : "Enter your password"
        }
        value={formData.password}
        onChange={onChange}
        minLength={isRegister ? 8 : undefined}
      />

      <button
        type="submit"
        className="primary-button"
        disabled={loading}
      >
        {loading
          ? isRegister
            ? "Creating account..."
            : "Signing in..."
          : isRegister
            ? "Create account"
            : "Sign in"}

        <span>→</span>
      </button>
    </form>
  );
}

export default AuthForm;
