import { useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, User, Lock, Eye, EyeOff, UserCog, ShieldCheck, Building2, Clock3 } from "lucide-react";
import { useT } from "@/i18n";
import { useAppDispatch, useAppSelector } from "@/hooks";
import { login, clearError, getRedirectPath } from "@/store/authSlice";
import type { PortalType } from "@/mocks/mockAuth";
import swmsLogoIcon from "@/assets/swms-logo-icon.png";

const trustItems = [
  { icon: ShieldCheck, labelKey: "sslProtected" as const },
  { icon: Building2, labelKey: "governmentAuthorized" as const },
  { icon: Clock3, labelKey: "twentyFourSevenSupport" as const },
];

interface DemoAccount {
  label: string;
  email: string;
  password: string;
}

interface PortalLoginFormProps {
  portal?: PortalType;
  title?: string;
  subtitle?: string;
  registerLink?: string;
  defaultEmail?: string;
  defaultPassword?: string;
  demoAccounts?: DemoAccount[];
}

export function PortalLoginForm({
  portal,
  title,
  subtitle,
  registerLink,
  defaultEmail = "",
  defaultPassword = "",
  demoAccounts,
}: PortalLoginFormProps) {
  const t = useT();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnUrl = searchParams.get('returnUrl');
  const { loading, error } = useAppSelector((s) => s.auth);

  const [email, setEmail] = useState(defaultEmail || "");
  const [password, setPassword] = useState(defaultPassword || "");
  const [remember, setRemember] = useState(true);
  const [showPw, setShowPw] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSigningIn(true);
    dispatch(clearError());
    const result = await dispatch(
      login({ email, password, remember, ...(portal ? { portal } : {}) }),
    );
    setSigningIn(false);
    if (login.fulfilled.match(result)) {
      // If there's a returnUrl (e.g. from QR code scan), go there after login
      navigate(returnUrl || getRedirectPath(result.payload.user.role), { replace: true });
    }
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: 11.5,
    fontWeight: 600,
    color: "#374151",
    marginBottom: 4,
  };
  const inputStyle: React.CSSProperties = {
    width: "100%",
    height: 38,
    border: "1.5px solid #E2E8F0",
    borderRadius: 12,
    paddingLeft: 34,
    paddingRight: 13,
    fontSize: 12.5,
    color: "#111827",
    background: "#F8FAFC",
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "inherit",
    transition: "border-color 0.2s, box-shadow 0.2s, background 0.2s",
  };
  const iconWrap: React.CSSProperties = {
    position: "absolute",
    left: 11,
    top: "50%",
    transform: "translateY(-50%)",
    color: "#94A3B8",
    display: "flex",
    alignItems: "center",
    pointerEvents: "none",
  };

  return (
    <div className="w-full">
      <div
        style={{
          background: "rgba(255,255,255,0.85)",
          backdropFilter: "blur(16px)",
          borderRadius: 20,
          border: "1px solid rgba(255,255,255,0.6)",
          boxShadow: "0 8px 40px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)",
        }}
        className="px-5 sm:px-[26px] pt-6 sm:pt-[26px] pb-5 sm:pb-5"
      >
        {/* ── Header ── */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            marginBottom: 19,
          }}
        >
          <img src={swmsLogoIcon} alt="SWMS Logo" className="h-14 sm:h-[64px] w-auto sm:w-[54px] object-contain" />
          <p style={{ fontSize: 12.5, fontWeight: 700, color: "#2563EB", margin: "5px 0 0", lineHeight: 1 }}>
            {t('municipality')}
          </p>
          <p style={{ fontSize: 10.5, color: "#94A3B8", margin: "2px 0 0" }}>
            {t('waterSupplyManagement')}
          </p>
          <h1 style={{
            fontSize: 22,
            fontWeight: 800,
            color: "#0F172A",
            margin: "11px 0 0",
            lineHeight: 1.2,
            letterSpacing: "-0.02em",
          }}>
            {title ?? `${t('welcomeBack')}!`}
          </h1>
          {subtitle && (
            <p style={{ fontSize: 12, color: "#94A3B8", margin: "3px 0 0" }}>
              {subtitle}
            </p>
          )}
          {!subtitle && !title && (
            <p style={{ fontSize: 12, color: "#94A3B8", margin: "3px 0 0" }}>
              {t('pleaseLogin')}
            </p>
          )}
        </div>

        {/* ── Error ── */}
        {error && (
          <div style={{
            background: "#FEF2F2",
            border: "1px solid #FECACA",
            borderRadius: 10,
            padding: "8px 12px",
            fontSize: 12,
            color: "#B91C1C",
            marginBottom: 13,
          }}>
            {error}
          </div>
        )}

        {/* ── Form ── */}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 11 }}>
            <label style={labelStyle}>{t('portalLoginUsername')}</label>
            <div style={{ position: "relative" }}>
              <span style={iconWrap}><User size={16} /></span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('enterUsername')}
                style={inputStyle}
                onFocus={(e) => {
                  e.target.style.borderColor = "#2563EB";
                  e.target.style.boxShadow = "0 0 0 2px rgba(37,99,235,0.1)";
                  e.target.style.background = "#FFFFFF";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#E2E8F0";
                  e.target.style.boxShadow = "none";
                  e.target.style.background = "#F8FAFC";
                }}
              />
            </div>
          </div>

          <div style={{ marginBottom: 11 }}>
            <label style={labelStyle}>{t('password')}</label>
            <div style={{ position: "relative" }}>
              <span style={iconWrap}><Lock size={16} /></span>
              <input
                type={showPw ? "text" : "password"}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('enterPassword')}
                style={{ ...inputStyle, paddingRight: 36 }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#2563EB";
                  e.target.style.boxShadow = "0 0 0 2px rgba(37,99,235,0.1)";
                  e.target.style.background = "#FFFFFF";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#E2E8F0";
                  e.target.style.boxShadow = "none";
                  e.target.style.background = "#F8FAFC";
                }}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                style={{
                  position: "absolute",
                  right: 10,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: "#94A3B8",
                  display: "flex",
                  alignItems: "center",
                  padding: 4,
                  lineHeight: 1,
                }}
                aria-label={showPw ? t('hidePassword') : t('showPassword')}
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Remember Me + Forgot Password */}
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 13 }}>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: "#374151", cursor: "pointer", userSelect: "none", fontWeight: 500 }}>
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                style={{ width: 16, height: 16, accentColor: "#2563EB", cursor: "pointer", margin: 0 }}
              />
              {t('rememberMe')}
            </label>
            <Link to="/forgot-password" style={{ fontSize: 12, fontWeight: 600, color: "#2563EB", textDecoration: "none" }}>
              {t('forgotPassword')}
            </Link>
          </div>

          {/* Sign In button */}
          <button
            type="submit"
            disabled={loading || signingIn}
            style={{
              width: "100%",
              height: 38,
              borderRadius: 12,
              border: "none",
              background: loading || signingIn ? "#93C5FD" : "#2563EB",
              color: "#FFFFFF",
              fontSize: 13,
              fontWeight: 700,
              cursor: loading || signingIn ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              fontFamily: "inherit",
              letterSpacing: "0.01em",
              transition: "background 0.15s, transform 0.1s",
              boxShadow: "0 4px 10px rgba(37,99,235,0.3)",
            }}
            onMouseEnter={(e) => {
              if (!loading && !signingIn) {
                (e.currentTarget as HTMLButtonElement).style.background = "#1D4ED8";
                (e.currentTarget as HTMLButtonElement).style.transform = "translateY(-1px)";
              }
            }}
            onMouseLeave={(e) => {
              if (!loading && !signingIn) {
                (e.currentTarget as HTMLButtonElement).style.background = "#2563EB";
                (e.currentTarget as HTMLButtonElement).style.transform = "translateY(0)";
              }
            }}
          >
            {loading || signingIn ? (
              <>
                <svg className="animate-spin" width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="4" />
                  <path d="M4 12a8 8 0 018-8" stroke="white" strokeWidth="4" strokeLinecap="round" />
                </svg>
                {t('signingIn')}
              </>
            ) : (
              <>
                {t('signIn')}
                <ArrowRight size={16} />
              </>
            )}
          </button>

          {/* Divider */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "13px 0" }}>
            <div style={{ flex: 1, height: 1, background: "#E2E8F0" }} />
            <span style={{ fontSize: 11.5, color: "#94A3B8" }}>{t('or')}</span>
            <div style={{ flex: 1, height: 1, background: "#E2E8F0" }} />
          </div>

          {/* Contact Administrator */}
          <a
            href="mailto:support@swms.gov.np"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              width: "100%",
              height: 38,
              borderRadius: 12,
              border: "1.5px solid #E2E8F0",
              background: "#F8FAFC",
              fontSize: 12,
              fontWeight: 600,
              color: "#475569",
              textDecoration: "none",
              boxSizing: "border-box",
              transition: "background 0.15s, border-color 0.15s",
            }}
            onMouseEnter={(e) => {
              const el = e.currentTarget;
              el.style.background = "#FFFFFF";
              el.style.borderColor = "#2563EB";
              el.style.color = "#2563EB";
            }}
            onMouseLeave={(e) => {
              const el = e.currentTarget;
              el.style.background = "#F8FAFC";
              el.style.borderColor = "#E2E8F0";
              el.style.color = "#475569";
            }}
          >
            <UserCog size={16} color="currentColor" />
            {t('contactAdministrator')}
          </a>

          {demoAccounts && demoAccounts.length > 0 && (
            <div style={{ marginTop: 13 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 9 }}>
                <div style={{ flex: 1, height: 1, background: "#E2E8F0" }} />
                <span style={{ fontSize: 11.5, color: "#94A3B8" }}>{t('demoCredentials')}</span>
                <div style={{ flex: 1, height: 1, background: "#E2E8F0" }} />
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6 }}>
                {demoAccounts.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => {
                      setEmail(acc.email);
                      setPassword(acc.password);
                    }}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      padding: "5px 10px",
                      borderRadius: 999,
                      border: "1.5px solid #DBEAFE",
                      background: "#EFF6FF",
                      fontSize: 11,
                      fontWeight: 700,
                      color: "#1D4ED8",
                      cursor: "pointer",
                      fontFamily: "inherit",
                      transition: "background 0.15s, border-color 0.15s",
                    }}
                    onMouseEnter={(e) => {
                      const el = e.currentTarget;
                      el.style.background = "#DBEAFE";
                      el.style.borderColor = "#93C5FD";
                    }}
                    onMouseLeave={(e) => {
                      const el = e.currentTarget;
                      el.style.background = "#EFF6FF";
                      el.style.borderColor = "#DBEAFE";
                    }}
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
              <p style={{ textAlign: "center", fontSize: 10.5, color: "#94A3B8", marginTop: 7, marginBottom: 0 }}>
                {t('roleBasedRedirect')}
              </p>
            </div>
          )}

          {registerLink && (
            <p style={{ textAlign: "center", fontSize: 11.5, color: "#94A3B8", marginTop: 11 }}>
              {t('newConsumer')}{" "}
              <Link to={registerLink} style={{ fontWeight: 700, color: "#2563EB", textDecoration: "none" }}>
                {t('registerHere')}
              </Link>
            </p>
          )}
        </form>
      </div>

      {/* ── Trust Badges ── */}
      <div style={{
        display: "flex",
        justifyContent: "center",
        flexWrap: "wrap",
        gap: 12,
        marginTop: 14,
      }}>
        {trustItems.map((item) => (
          <div key={item.labelKey} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#64748B" }}>
            <item.icon size={14} color="#2563EB" />
            <span>{t(item.labelKey)}</span>
          </div>
        ))}
      </div>

      {/* ── Footer ── */}
      <div style={{ textAlign: "center", marginTop: 10, lineHeight: 1.7 }}>
        <p style={{ fontSize: 10.5, color: "#94A3B8", margin: 0 }}>
          {t('copyrightText')}
        </p>
        <p style={{ fontSize: 10.5, color: "#94A3B8", margin: 0 }}>
          {t('poweredBy')}{" "}
          <a href="#" style={{ color: "#2563EB", fontWeight: 600, textDecoration: "none" }}>
            {t('municipalityITDepartment')}
          </a>
        </p>
      </div>
    </div>
  );
}
