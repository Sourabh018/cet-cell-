import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthForm, Field } from "../components/AuthShell";
import { useAuthStore } from "../store/authStore";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, isLoading, error, clearError } = useAuthStore();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmError, setConfirmError] = useState("");

   const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+([.][A-Za-z0-9-]+)*[.][A-Za-z]{2,}$/;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setConfirmError("Invalid email format");
      return;
    }
    if (password !== confirmPassword) {
      setConfirmError("Passwords do not match");
      return;
    }
    setConfirmError("");
    try {
      await register({ name, email: email.trim(), password });
      navigate("/dashboard");
    } catch {
      // Error handled by store
    }
  };

  return (
    <AuthForm title="Create your account">
      <form onSubmit={handleSubmit}>
        <Field label="Full name" id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        <Field label="Email" id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <Field label="Password" id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} placeholder="At least 6 characters" autoComplete="new-password" />
        <Field label="Confirm password" id="confirm" type="password" value={confirmPassword} onChange={(e) => { setConfirmPassword(e.target.value); setConfirmError(""); }} autoComplete="new-password" />
        {confirmError && <div className="au-err" role="alert">{confirmError}</div>}
        {error && (
          <div className="au-err" role="alert">{error} <button type="button" className="underline ml-2" onClick={clearError}>Dismiss</button></div>
        )}
        <button type="submit" className="au-btn" disabled={isLoading}>{isLoading ? "Creating account…" : "Create account"}</button>
      </form>
      <p className="text-center mt-6">Have an account? <Link to="/login" className="au-link">Sign in</Link></p>
    </AuthForm>
  );
}
