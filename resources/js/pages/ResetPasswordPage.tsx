import { useState, useMemo, useEffect, type FormEvent } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { Lock, Eye, EyeOff, CheckCircle2, ArrowLeft, X, Check } from "lucide-react";
import api from "@/api/client";
import { endpoints } from "@/services/endpoints";
import { useT } from "@/i18n";

const requirements = [
  { label: "min8", test: (v: string) => v.length >= 8 },
  { label: "hasUppercase", test: (v: string) => /[A-Z]/.test(v) },
  { label: "hasLowercase", test: (v: string) => /[a-z]/.test(v) },
  { label: "hasDigit", test: (v: string) => /\d/.test(v) },
];

export default function ResetPasswordPage() {
  const t = useT() as any;
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";
  const email = searchParams.get("email") || "";

  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showPw2, setShowPw2] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingToken, setCheckingToken] = useState(true);
  const [tokenValid, setTokenValid] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [redirectPath, setRedirectPath] = useState("/consumer/login");

  const allMet = useMemo(() => requirements.every((r) => r.test(password)), [password]);
  const passwordsMatch = password === passwordConfirmation;

  useEffect(() => {
    if (!token || !email) {
      setCheckingToken(false);
      return;
    }

    let cancelled = false;
    api.post(endpoints.auth.verifyResetToken, { email, token })
      .then(() => {
        if (!cancelled) setTokenValid(true);
      })
      .catch(() => {
        if (!cancelled) setError(t("invalidLinkDesc") || "This password setup link is invalid or expired.");
      })
      .finally(() => {
        if (!cancelled) setCheckingToken(false);
      });

    return () => { cancelled = true };
  }, [email, token, t]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!allMet) { setError(t("passwordRequirementsNotMet") || "Password does not meet all requirements"); return }
    if (!passwordsMatch) { setError(t("passwordsDoNotMatch")); return }
    setLoading(true);
    setError("");
    try {
      const res = await api.post(endpoints.auth.resetPassword, {
        email, token, password, password_confirmation: passwordConfirmation,
      });
      if (res.data?.success) {
        setRedirectPath(res.data?.data?.redirect || "/consumer/login");
        setSuccess(true);
      } else setError(res.data?.message || t("failedResetPassword"));
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || t("somethingWentWrong"));
    } finally {
      setLoading(false);
    }
  };

  const labelStyle: React.CSSProperties = {
    display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 6,
  };
  const inputStyle: React.CSSProperties = {
    width: "100%", height: 46, border: "1px solid #D1D5DB", borderRadius: 10,
    paddingLeft: 44, paddingRight: 44, fontSize: 14, color: "#111827",
    background: "#FFFFFF", outline: "none", boxSizing: "border-box",
    fontFamily: "inherit", transition: "border-color 0.15s, box-shadow 0.15s",
  };
  const iconWrap: React.CSSProperties = {
    position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)",
    color: "#9CA3AF", display: "flex", alignItems: "center", pointerEvents: "none",
  };

  if (!token || !email || checkingToken || !tokenValid) {
    return (
      <div className="w-full max-w-[500px]" style={{ textAlign: "center" }}>
        <div className="px-6 sm:px-10 py-10 sm:py-12" style={{ background: "#FFFFFF", borderRadius: 16, border: "1px solid #E5E7EB", boxShadow: "0 4px 24px rgba(0,0,0,0.07)" }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: checkingToken ? "#111827" : "#DC2626", margin: "0 0 8px" }}>{checkingToken ? t("loading") : t("invalidLink")}</h1>
          <p style={{ fontSize: 14, color: "#64748B", margin: "0 0 20px" }}>{checkingToken ? t("loading") : (error || t("invalidLinkDesc"))}</p>
          <Link to="/consumer/login" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 600, color: "#2563EB", textDecoration: "none" }}>
            <ArrowLeft size={16} /> {t("backToLogin")}
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="w-full max-w-[500px]" style={{ textAlign: "center" }}>
        <div className="px-6 sm:px-10 py-10 sm:py-12" style={{ background: "#FFFFFF", borderRadius: 16, border: "1px solid #E5E7EB", boxShadow: "0 4px 24px rgba(0,0,0,0.07)" }}>
          <CheckCircle2 className="w-12 h-12 sm:w-14 sm:h-14" color="#059669" style={{ marginBottom: 16 }} />
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#111827", margin: "0 0 8px" }}>{t("passwordReset")}</h1>
          <p style={{ fontSize: 14, color: "#64748B", lineHeight: 1.6, margin: "0 0 20px" }}>{t("passwordResetDesc")}</p>
          <button onClick={() => navigate(redirectPath)} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "12px 32px", borderRadius: 10, border: "none", background: "#2563EB", color: "#fff", fontSize: 15, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}>
            {t("signInNow")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[500px]">
      <div className="px-5 sm:px-10 pt-6 sm:pt-7 pb-5 sm:pb-6" style={{ background: "#FFFFFF", borderRadius: 16, border: "1px solid #E5E7EB", boxShadow: "0 4px 24px rgba(0,0,0,0.07)" }}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "#111827", margin: "0 0 4px" }}>{t("resetPasswordTitle")}</h1>
          <p style={{ fontSize: 14, color: "#9CA3AF", margin: 0 }}>{t("enterNewPassword")}</p>
        </div>

        {error && (
          <div style={{ background: "#FEF2F2", border: "1px solid #FECACA", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#B91C1C", marginBottom: 16 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 12 }}>
            <label style={labelStyle}>{t("newPasswordLabel")}</label>
            <div style={{ position: "relative" }}>
              <span style={iconWrap}><Lock size={16} /></span>
              <input
                type={showPw ? "text" : "password"} required value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t("enterNewPasswordPlaceholder")}
                style={inputStyle}
                onFocus={(e) => { e.target.style.borderColor = "#2563EB"; e.target.style.boxShadow = "0 0 0 3px rgba(37,99,235,0.1)" }}
                onBlur={(e) => { e.target.style.borderColor = "#D1D5DB"; e.target.style.boxShadow = "none" }}
              />
              <button type="button" onClick={() => setShowPw(!showPw)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#9CA3AF", display: "flex", alignItems: "center", padding: 4 }} aria-label={showPw ? t("hidePassword") : t("showPassword")}>
                {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {password.length > 0 && (
              <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 4 }}>
                {requirements.map((r) => {
                  const ok = r.test(password);
                  return (
                    <div key={r.label} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: ok ? "#059669" : "#9CA3AF" }}>
                      {ok ? <Check size={13} /> : <X size={13} />}
                      {t(r.label)}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>{t("confirmPasswordLabel")}</label>
            <div style={{ position: "relative" }}>
              <span style={iconWrap}><Lock size={16} /></span>
              <input
                type={showPw2 ? "text" : "password"} required value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                placeholder={t("confirmNewPasswordPlaceholder")}
                style={inputStyle}
                onFocus={(e) => { e.target.style.borderColor = "#2563EB"; e.target.style.boxShadow = "0 0 0 3px rgba(37,99,235,0.1)" }}
                onBlur={(e) => { e.target.style.borderColor = "#D1D5DB"; e.target.style.boxShadow = "none" }}
              />
              <button type="button" onClick={() => setShowPw2(!showPw2)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", cursor: "pointer", color: "#9CA3AF", display: "flex", alignItems: "center", padding: 4 }} aria-label={showPw ? t("hidePassword") : t("showPassword")}>
                {showPw2 ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            {passwordConfirmation.length > 0 && !passwordsMatch && (
              <p style={{ fontSize: 12, color: "#DC2626", margin: "6px 0 0" }}>{t("passwordsDoNotMatch")}</p>
            )}
          </div>

          <button
            type="submit" disabled={loading}
            style={{ width: "100%", height: 48, borderRadius: 10, border: "none", background: loading ? "#93C5FD" : "#2563EB", color: "#FFFFFF", fontSize: 15, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: "inherit", transition: "background 0.15s", marginBottom: 16 }}
          >
            {loading ? t("resettingDots") : t("resetPasswordTitle")}
          </button>

          <div style={{ textAlign: "center" }}>
            <Link to="/consumer/login" style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 14, fontWeight: 600, color: "#2563EB", textDecoration: "none" }}>
              <ArrowLeft size={16} /> {t("backToLogin")}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
