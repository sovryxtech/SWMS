import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Mail, ArrowLeft, CheckCircle2 } from "lucide-react";
import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import { useT } from "@/i18n";

export default function ForgotPasswordPage() {
  const t = useT() as any;
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await api.post(endpoints.auth.forgotPassword, { email });
      if (res.data?.success) {
        setSent(true);
      } else {
        setError(res.data?.message || t("failedSendResetLink"));
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || t("somethingWentWrong"));
    } finally {
      setLoading(false);
    }
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: 13,
    fontWeight: 600,
    color: "#374151",
    marginBottom: 6,
  };
  const inputStyle: React.CSSProperties = {
    width: "100%",
    height: 46,
    border: "1px solid #D1D5DB",
    borderRadius: 10,
    paddingLeft: 44,
    paddingRight: 16,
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

  if (sent) {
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
            {t("checkYourEmail")}
          </h1>
          <p style={{ fontSize: 14, color: "#64748B", lineHeight: 1.6, margin: "0 0 20px" }}>
            {t("checkYourEmailDesc")} <strong>{email}</strong>. {t("checkYourEmailDesc2")}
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
            <ArrowLeft size={16} /> {t("backToLogin")}
          </Link>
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
            {t("forgotPasswordTitle")}
          </h1>
          <p style={{ fontSize: 14, color: "#9CA3AF", margin: 0 }}>
            {t("forgotPasswordSub")}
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
          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>{t("emailAddress")}</label>
            <div style={{ position: "relative" }}>
              <span style={iconWrap}>
                <Mail size={16} />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t("enterEmail") || "Enter your email"}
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
              marginBottom: 16,
            }}
          >
            {loading ? t("sendingDots") : t("sendResetLink")}
          </button>

          <div style={{ textAlign: "center" }}>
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
              <ArrowLeft size={16} /> {t("backToLogin")}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
