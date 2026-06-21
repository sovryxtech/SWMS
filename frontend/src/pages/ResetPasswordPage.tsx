import { useState, type FormEvent } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { Lock, Eye, EyeOff, CheckCircle2, ArrowLeft } from "lucide-react";
import api from "@/api/client";
import { endpoints } from "@/services/endpoints";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";
  const email = searchParams.get("email") || "";

  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (password !== passwordConfirmation) {
      setError("Passwords do not match");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await api.post(endpoints.auth.resetPassword, {
        email,
        token,
        password,
        password_confirmation: passwordConfirmation,
      });
      if (res.data?.success) {
        setSuccess(true);
      } else {
        setError(res.data?.message || "Failed to reset password");
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    height: 46,
    border: "1px solid #D1D5DB",
    borderRadius: 10,
    paddingLeft: 44,
    paddingRight: 44,
    fontSize: 14,
    color: "#111827",
    background: "#FFFFFF",
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "inherit",
    transition: "border-color 0.15s, box-shadow 0.15s",
  };
  const iconWrap: React.CSSProperties = {
    position: "absolute",
    left: 14,
    top: "50%",
    transform: "translateY(-50%)",
    color: "#9CA3AF",
    display: "flex",
    alignItems: "center",
    pointerEvents: "none",
  };

  if (!token || !email) {
    return (
      <div className="w-full max-w-[500px]" style={{ textAlign: "center" }}>
        <div className="px-6 sm:px-10 py-10 sm:py-12" style={{
          background: "#FFFFFF",
          borderRadius: 16,
          border: "1px solid #E5E7EB",
          boxShadow: "0 4px 24px rgba(0,0,0,0.07)",
        }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#DC2626", margin: "0 0 8px" }}>
            Invalid Link
          </h1>
          <p style={{ fontSize: 14, color: "#64748B", margin: "0 0 20px" }}>
            This password reset link is invalid or has expired.
          </p>
          <Link
            to="/admin/login"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              fontSize: 14,
              fontWeight: 600,
              color: "#2563EB",
              textDecoration: "none",
            }}
          >
            <ArrowLeft size={16} /> Back to Login
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="w-full max-w-[500px]" style={{ textAlign: "center" }}>
        <div className="px-6 sm:px-10 py-10 sm:py-12" style={{
          background: "#FFFFFF",
          borderRadius: 16,
          border: "1px solid #E5E7EB",
          boxShadow: "0 4px 24px rgba(0,0,0,0.07)",
        }}>
          <CheckCircle2 className="w-12 h-12 sm:w-14 sm:h-14" color="#059669" style={{ marginBottom: 16 }} />
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#111827", margin: "0 0 8px" }}>
            Password Reset!
          </h1>
          <p style={{ fontSize: 14, color: "#64748B", lineHeight: 1.6, margin: "0 0 20px" }}>
            Your password has been successfully reset. You can now sign in with your new password.
          </p>
          <button
            onClick={() => navigate("/admin/login")}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "12px 32px",
              borderRadius: 10,
              border: "none",
              background: "#2563EB",
              color: "#fff",
              fontSize: 15,
              fontWeight: 700,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            Sign In Now
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[500px]">
      <div className="px-5 sm:px-10 pt-6 sm:pt-7 pb-5 sm:pb-6" style={{
        background: "#FFFFFF",
        borderRadius: 16,
        border: "1px solid #E5E7EB",
        boxShadow: "0 4px 24px rgba(0,0,0,0.07)",
      }}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#111827", margin: "0 0 4px" }}>
            Reset Password
          </h1>
          <p style={{ fontSize: 14, color: "#9CA3AF", margin: 0 }}>
            Enter your new password
          </p>
        </div>

        {error && (
          <div style={{
            background: "#FEF2F2",
            border: "1px solid #FECACA",
            borderRadius: 8,
            padding: "10px 14px",
            fontSize: 13,
            color: "#B91C1C",
            marginBottom: 16,
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 12 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
              New Password
            </label>
            <div style={{ position: "relative" }}>
              <span style={iconWrap}>
                <Lock size={16} />
              </span>
              <input
                type={showPw ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
                style={inputStyle}
                onFocus={(e) => {
                  e.target.style.borderColor = "#2563EB";
                  e.target.style.boxShadow = "0 0 0 3px rgba(37,99,235,0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#D1D5DB";
                  e.target.style.boxShadow = "none";
                }}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#9CA3AF",
                  display: "flex",
                  alignItems: "center",
                  padding: 4,
                }}
                aria-label={showPw ? "Hide password" : "Show password"}
              >
                {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
              Confirm Password
            </label>
            <div style={{ position: "relative" }}>
              <span style={iconWrap}>
                <Lock size={16} />
              </span>
              <input
                type={showPw ? "text" : "password"}
                required
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                placeholder="Confirm new password"
                style={inputStyle}
                onFocus={(e) => {
                  e.target.style.borderColor = "#2563EB";
                  e.target.style.boxShadow = "0 0 0 3px rgba(37,99,235,0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#D1D5DB";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              height: 48,
              borderRadius: 10,
              border: "none",
              background: loading ? "#93C5FD" : "#2563EB",
              color: "#FFFFFF",
              fontSize: 15,
              fontWeight: 700,
              cursor: loading ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              fontFamily: "inherit",
              transition: "background 0.15s",
            }}
          >
            {loading ? "Resetting..." : "Reset Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
