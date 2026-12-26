import { useState } from "react";
import { supabase } from "./lib/supabase";
import "./Auth.css";

export default function Auth({
  isPasswordRecovery = false,
  onPasswordUpdated,
}) {
  const [mode, setMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  const isSignup = mode === "signup";
  const isForgotPassword = mode === "forgot";

  const clearMessages = () => {
    setError("");
    setInfo("");
  };

  const switchMode = (newMode) => {
    setMode(newMode);
    clearMessages();
    setPassword("");
    setShowPassword(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    clearMessages();
    setLoading(true);

    try {
      // Forgot password
      if (isForgotPassword) {
        if (!email.trim()) {
          throw new Error("Email is required.");
        }

        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: window.location.origin,
          }
        );

        if (error) throw error;

        setInfo("Password reset link sent! Please check your email.");
        return;
      }

      // Validation
      if (isSignup && !fullName.trim()) {
        throw new Error("Full name is required.");
      }

      if (!email.trim()) {
        throw new Error("Email is required.");
      }

      if (password.length < 6) {
        throw new Error("Password must be at least 6 characters.");
      }

      // Signup
      if (isSignup) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim(),
            },
            emailRedirectTo: window.location.origin,
          },
        });

        if (error) throw error;

        if (data.user && data.user.identities?.length === 0) {
          setError(
            "An account with this email already exists. Try logging in."
          );
        } else if (!data.session) {
          setInfo(
            "Account created! Check your email, click the verification link, then log in."
          );
        }
      } else {
        // Login
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) throw error;
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Password recovery
  const handleUpdatePassword = async (e) => {
    e.preventDefault();

    clearMessages();

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) throw error;

      setInfo("Password updated successfully! Please log in again.");

      await supabase.auth.signOut();

      onPasswordUpdated?.();
    } catch (err) {
      setError(err.message || "Could not update password.");
    } finally {
      setLoading(false);
    }
  };

  const showBranding = !isPasswordRecovery;

  return (
    <main className="auth-page">
      {/* LEFT BRANDING SECTION */}
      {showBranding && (
        <section className="auth-brand-panel">
          <div className="auth-brand-content">

            <div className="auth-brand-logo">
              <span className="auth-logo-mark">H</span>
              <span>
                HostelFix <b>AI</b>
              </span>
            </div>

            <div className="auth-brand-message">
              <span className="auth-eyebrow">
                SMART HOSTEL MANAGEMENT
              </span>

              <h1>
                Better living.
                <br />
                <span>Faster fixing.</span>
              </h1>

              <p>
                A smarter way to manage hostel complaints,
                track maintenance requests and keep your
                living environment running smoothly.
              </p>

              <div className="auth-feature-list">
                <div className="auth-feature">
                  <span className="auth-feature-icon">✓</span>
                  <span>Easy complaint management</span>
                </div>

                <div className="auth-feature">
                  <span className="auth-feature-icon">✓</span>
                  <span>Real-time complaint tracking</span>
                </div>

                <div className="auth-feature">
                  <span className="auth-feature-icon">✓</span>
                  <span>Connected hostel management</span>
                </div>
              </div>
            </div>

            <div className="auth-brand-footer">
              <span>HOSTELFIX AI</span>
              <span>Making hostel life simpler.</span>
            </div>

          </div>

          <div className="auth-decoration auth-decoration-one"></div>
          <div className="auth-decoration auth-decoration-two"></div>
        </section>
      )}

      {/* RIGHT FORM SECTION */}
      <section className="auth-form-panel">
        <div className="auth-form-container">

          {/* Password Recovery Heading */}
          {isPasswordRecovery && (
            <div className="auth-recovery-heading">
              <div className="auth-recovery-icon">🔐</div>
              <h1>Create a new password</h1>
              <p>
                Choose a new password for your HostelFix AI account.
              </p>
            </div>
          )}

          {/* Login / Signup / Forgot Password Heading */}
          {!isPasswordRecovery && (
            <div className="auth-heading">
              <span className="auth-welcome">
                {isSignup ? "GET STARTED" : "WELCOME BACK"}
              </span>

              <h2>
                {isSignup
                  ? "Create your account"
                  : isForgotPassword
                    ? "Reset your password"
                    : "Sign in to your account"}
              </h2>

              <p>
                {isSignup
                  ? "Join HostelFix AI and manage your hostel experience."
                  : isForgotPassword
                    ? "Enter your email and we'll send you a reset link."
                    : "Enter your details to access your dashboard."}
              </p>
            </div>
          )}

          {/* FORM */}
          <form
            className="auth-card"
            onSubmit={
              isPasswordRecovery
                ? handleUpdatePassword
                : handleSubmit
            }
            noValidate
          >

            {/* Full Name */}
            {!isPasswordRecovery && isSignup && (
              <label className="auth-field">
                <span>Full name</span>

                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </label>
            )}

            {/* Email */}
            {!isPasswordRecovery && (
              <label className="auth-field">
                <span>Email address</span>

                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </label>
            )}

            {/* Login / Signup Password */}
            {!isPasswordRecovery && !isForgotPassword && (
              <label className="auth-field">
                <span>Password</span>

                <div className="auth-password-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={
                      isSignup ? "new-password" : "current-password"
                    }
                    required
                  />

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </label>
            )}

            {/* New Password */}
            {isPasswordRecovery && (
              <>
                <label className="auth-field">
                  <span>New password</span>

                  <div className="auth-password-wrapper">
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter new password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      className="auth-password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </label>

                <label className="auth-field">
                  <span>Confirm new password</span>

                  <div className="auth-password-wrapper">
                    <input
                      type={
                        showConfirmPassword ? "text" : "password"
                      }
                      placeholder="Confirm your new password"
                      value={confirmPassword}
                      onChange={(e) =>
                        setConfirmPassword(e.target.value)
                      }
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      className="auth-password-toggle"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      aria-label={
                        showConfirmPassword
                          ? "Hide confirm password"
                          : "Show confirm password"
                      }
                    >
                      {showConfirmPassword ? "Hide" : "Show"}
                    </button>
                  </div>
                </label>
              </>
            )}

            {/* Forgot Password */}
            {!isSignup &&
              !isForgotPassword &&
              !isPasswordRecovery && (
                <div className="auth-forgot">
                  <button
                    type="button"
                    onClick={() => switchMode("forgot")}
                  >
                    Forgot password?
                  </button>
                </div>
              )}

            {/* Error */}
            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}

            {/* Success */}
            {info && (
              <p className="auth-info" role="status">
                {info}
              </p>
            )}

            {/* Submit Button */}
            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading && <span className="spinner" />}

              {loading
                ? "Please wait..."
                : isPasswordRecovery
                  ? "Update Password"
                  : isSignup
                    ? "Create Account"
                    : isForgotPassword
                      ? "Send Reset Link"
                      : "Sign In"}

              {!loading && !isPasswordRecovery && !isForgotPassword && (
                <span className="auth-button-arrow">→</span>
              )}
            </button>

          </form>

          {/* Navigation */}
          {!isPasswordRecovery && (
            <div className="auth-bottom-text">
              {isForgotPassword
                ? "Remember your password?"
                : isSignup
                  ? "Already have an account?"
                  : "Don't have an account?"}

              <button
                type="button"
                onClick={() =>
                  switchMode(
                    isForgotPassword || isSignup
                      ? "login"
                      : "signup"
                  )
                }
              >
                {isForgotPassword || isSignup
                  ? "Sign in"
                  : "Create account"}
              </button>
            </div>
          )}

          <div className="auth-security-note">
            <span>🔒</span>
            Your account information is securely protected.
          </div>

        </div>
      </section>
    </main>
  );
}