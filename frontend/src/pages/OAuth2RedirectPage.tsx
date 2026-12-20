import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

export default function OAuth2RedirectPage() {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    const refreshToken = params.get("refreshToken");

    if (token && refreshToken) {
      // Decode user info from JWT payload
      const payload = JSON.parse(atob(token.split(".")[1]));

      localStorage.setItem("refreshToken", refreshToken);

      setAuth({
        accessToken: token,
        refreshToken,
        user: {
          id: payload.userId || payload.sub,
          name: payload.name || "",
          email: payload.sub,
          role: payload.role || "STUDENT",
        },
      });

      navigate("/dashboard", { replace: true });
    } else {
      navigate("/login?error=oauth_failed", { replace: true });
    }
  }, []);

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f8fafc",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    }}>
      <div style={{ textAlign: "center" }}>
        <div style={{
          width: 44, height: 44,
          border: "4px solid #cbd5e1",
          borderTopColor: "#1d4ed8",
          borderRadius: "50%",
          animation: "spin 0.8s linear infinite",
          margin: "0 auto 16px",
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <p style={{ color: "#334155", fontSize: 16, fontFamily: "IBM Plex Sans, sans-serif" }}>
          Signing you in…
        </p>
      </div>
    </div>
  );
}