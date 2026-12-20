import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthForm, Field } from "../components/AuthShell";
import { useAuthStore } from "../store/authStore";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, isLoading, error, clearError } = useAuthStore();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login({ email, password });
      navigate("/dashboard");
    } catch {
      // Error handled by store
    }
  };

  return (
    <AuthForm title="Welcome back">
      <form onSubmit={handleSubmit}>
        <Field label="Email" id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <Field label="Password" id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        {error && (
          <div className="au-err" role="alert">{error} <button type="button" className="underline ml-2" onClick={clearError}>Dismiss</button></div>
        )}
        <button type="submit" className="au-btn" disabled={isLoading}>{isLoading ? "Signing in…" : "Sign in"}</button>
      </form>
      <p className="text-center mt-6">New here? <Link to="/register" className="au-link">Create account</Link></p>
    </AuthForm>
  );
}
