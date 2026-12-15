"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  FaEye,
  FaEyeSlash,
  FaShieldHalved,
  FaCircleCheck,
  FaTriangleExclamation,
  FaArrowLeft,
  FaSpinner,
  FaEnvelope,
  FaLock,
  FaKey,
} from "react-icons/fa6";

const BACKEND_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4090";

export default function AdminLoginPage() {
  const router = useRouter();

  // Form inputs
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Forgot Password modal state
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState<"email" | "otp" | "newPassword">("email");
  const [forgotEmail, setForgotEmail] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [forgotLoading, setForgotLoading] = useState(false);
  const [forgotError, setForgotError] = useState<string | null>(null);
  const [forgotSuccess, setForgotSuccess] = useState<string | null>(null);

  // If already logged in, redirect to dashboard
  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (token) {
      router.replace("/dashboard");
    }
  }, [router]);

  // Handle Admin Login
  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!email.trim() || !password) {
      setError("Please provide both email and password.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || "Invalid administrator credentials.");
        return;
      }

      // Save admin credentials
      localStorage.setItem("adminToken", data.data.token);
      localStorage.setItem("adminUser", JSON.stringify(data.data.admin));

      setSuccessMessage("Authentication successful! Redirecting to dashboard...");
      setTimeout(() => {
        router.push("/dashboard");
      }, 500);
    } catch (err: any) {
      setError(err.message || "Network error. Make sure the backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  // Step 1: Send OTP to Admin Email
  const handleSendOtp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setForgotError(null);
    setForgotSuccess(null);

    if (!forgotEmail.trim()) {
      setForgotError("Please enter your registered administrator email address.");
      return;
    }

    setForgotLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/admin/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail.trim() }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setForgotError(data.message || "Failed to send reset OTP.");
        return;
      }

      setForgotSuccess(data.message);
      setForgotStep("otp");
    } catch (err: any) {
      setForgotError(err.message || "Network error requesting reset code.");
    } finally {
      setForgotLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setForgotError(null);
    setForgotSuccess(null);

    if (!otpCode.trim()) {
      setForgotError("Please enter the 6-digit OTP code sent to your email.");
      return;
    }

    setForgotLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/admin/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail.trim(), otp: otpCode.trim() }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setForgotError(data.message || "Invalid or expired OTP code.");
        return;
      }

      setForgotSuccess("OTP verified! Please set your new secure password.");
      setForgotStep("newPassword");
    } catch (err: any) {
      setForgotError(err.message || "Error validating OTP code.");
    } finally {
      setForgotLoading(false);
    }
  };

  // Step 3: Reset Password
  const handleResetPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setForgotError(null);
    setForgotSuccess(null);

    if (!newPassword || newPassword.length < 6) {
      setForgotError("New password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setForgotError("Passwords do not match. Please recheck.");
      return;
    }

    setForgotLoading(true);
    try {
      const res = await fetch(`${BACKEND_URL}/api/admin/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: forgotEmail.trim(),
          otp: otpCode.trim(),
          newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        setForgotError(data.message || "Failed to update password.");
        return;
      }

      setSuccessMessage("Password reset successfully! Please log in with your new credentials.");
      setEmail(forgotEmail);
      setPassword("");
      setShowForgotModal(false);
      setForgotStep("email");
      setOtpCode("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setForgotError(err.message || "Failed to update password.");
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6fa]">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-[#ececf1] bg-white/90 backdrop-blur-md">
        <div className="flex h-16 w-full items-center justify-between px-[25px]">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1b4a9c] text-[13px] font-bold text-white">
              M
            </span>
            <span className="text-[15px] font-bold tracking-[0.18em] text-[#18181b]">
              OMI ME<span className="text-[#e0232f]">DX</span>
            </span>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-[#ececf1] px-3 py-1.5 text-xs text-[#52525b]">
            <FaShieldHalved className="h-3.5 w-3.5 text-[#1b4a9c]" />
            <span>Authorized personnel only</span>
          </div>
        </div>
      </header>

      {/* Login Box Body */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-12">
        <div className="pointer-events-none absolute -left-32 top-10 h-96 w-96 rounded-full bg-[#1b4a9c]/15 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[#e0232f]/10 blur-3xl" />
        <div className="relative w-full max-w-[440px] rounded-[28px] border border-[#ececf1] bg-white p-7 sm:p-9 shadow-[0_10px_40px_rgba(27,74,156,0.10)]">
          {/* Header */}
          <div className="mb-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eef3fb] px-3 py-1 text-xs font-semibold text-[#1b4a9c] mb-3">
              <FaShieldHalved className="h-3 w-3" />
              Secure Administration
            </span>
            <h1 className="text-[32px] font-semibold leading-tight text-[#18181b]">
              Admin Log in
            </h1>
            <p className="mt-1 text-sm text-[#71717a]">
              Sign in to manage diagnostic tests, patient bookings, and records.
            </p>
          </div>

          {/* Feedback Alerts */}
          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-700">
              <FaTriangleExclamation className="h-4 w-4 shrink-0 text-red-500 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="mb-5 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-700">
              <FaCircleCheck className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Login Form */}
          <form noValidate onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-semibold text-black mb-1.5"
              >
                Administrator Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="mrabdullahamjid33@gmail.com"
                className="h-12 w-full rounded-xl border border-[#ececf1] px-4 text-base outline-none focus:border-[#1b4a9c] transition-colors"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-semibold text-black"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotEmail(email.trim());
                    setShowForgotModal(true);
                    setForgotError(null);
                    setForgotSuccess(null);
                    setForgotStep("email");
                  }}
                  className="text-xs font-semibold text-[#18181b] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter administrator password"
                  className="h-12 w-full rounded-xl border border-[#ececf1] pl-4 pr-12 text-base outline-none focus:border-[#1b4a9c] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#71717a] hover:text-[#18181b] transition-colors"
                >
                  {showPassword ? (
                    <FaEyeSlash className="h-[18px] w-[18px]" />
                  ) : (
                    <FaEye className="h-[18px] w-[18px]" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-[#e0232f] hover:bg-[#c41b27] px-5 text-center text-base font-bold text-white transition-colors disabled:opacity-60 shadow-sm"
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <FaSpinner className="h-4 w-4 animate-spin" />
                  <span>Authenticating...</span>
                </div>
              ) : (
                "Log in as Admin"
              )}
            </button>
          </form>

          {/* Seeded Credentials Helper */}
          <div className="mt-6 rounded-xl bg-[#eef3fb] border border-[#dde6f5] p-3.5 text-xs text-[#71717a] leading-relaxed">
            <span className="font-semibold text-[#18181b] block mb-1">
              Designated Operator Credentials:
            </span>
            Email: <code className="text-[#1b4a9c] font-bold">mrabdullahamjid33@gmail.com</code>
            <br />
            Password: <code className="text-[#1b4a9c] font-bold">system123!</code>
          </div>
        </div>
      </div>

      {/* Forgot Password Flow Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-[480px] rounded-2xl border border-[#ececf1] bg-white p-7 sm:p-8 shadow-xl relative animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#eef3fb] text-[#1b4a9c] border border-[#dde6f5]">
                  <FaKey className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-[#18181b]">
                    Reset Admin Password
                  </h3>
                  <p className="text-xs text-[#71717a]">
                    {forgotStep === "email" && "Step 1 of 3: Verification OTP"}
                    {forgotStep === "otp" && "Step 2 of 3: Enter 6-digit Code"}
                    {forgotStep === "newPassword" && "Step 3 of 3: Create New Password"}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowForgotModal(false)}
                className="text-xs font-semibold text-[#71717a] hover:text-[#18181b] px-2 py-1 rounded-lg cursor-pointer"
              >
                Close
              </button>
            </div>

            {/* Error & Success Messages */}
            {forgotError && (
              <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                <FaTriangleExclamation className="h-4 w-4 shrink-0 text-red-500 mt-0.5" />
                <span>{forgotError}</span>
              </div>
            )}

            {forgotSuccess && (
              <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
                <FaCircleCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{forgotSuccess}</span>
              </div>
            )}

            {/* Step 1: Send OTP to Email */}
            {forgotStep === "email" && (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <p className="text-xs text-[#71717a] leading-relaxed">
                  Enter your registered administrator email address. We will dispatch a 6-digit verification code to reset your password.
                </p>

                <div>
                  <label className="block text-sm font-semibold text-black mb-1.5">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="mrabdullahamjid33@gmail.com"
                    className="h-12 w-full rounded-xl border border-[#ececf1] px-4 text-base outline-none focus:border-[#1b4a9c]"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-[#18181b] hover:bg-[#3f3f46] px-5 text-center text-sm font-bold text-white transition-colors disabled:opacity-60"
                  >
                    {forgotLoading ? (
                      <div className="flex items-center gap-2">
                        <FaSpinner className="h-4 w-4 animate-spin" />
                        <span>Sending OTP...</span>
                      </div>
                    ) : (
                      "Send 6-Digit OTP"
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Step 2: Verify OTP */}
            {forgotStep === "otp" && (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <p className="text-xs text-[#71717a] leading-relaxed">
                  A verification code has been dispatched to{" "}
                  <strong className="text-[#18181b]">{forgotEmail}</strong>. Please enter the 6-digit code below:
                </p>

                <div>
                  <label className="block text-sm font-semibold text-black mb-1.5">
                    6-Digit OTP Code
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="h-12 w-full rounded-xl border border-[#ececf1] px-4 text-center text-xl font-bold tracking-widest text-[#18181b] outline-none focus:border-[#1b4a9c]"
                  />
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotStep("email")}
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#71717a] hover:text-[#18181b] cursor-pointer"
                  >
                    <FaArrowLeft className="h-3 w-3" />
                    <span>Change Email</span>
                  </button>

                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="flex h-11 cursor-pointer items-center justify-center rounded-full bg-[#18181b] hover:bg-[#3f3f46] px-6 text-center text-sm font-bold text-white transition-colors disabled:opacity-60"
                  >
                    {forgotLoading ? (
                      <div className="flex items-center gap-2">
                        <FaSpinner className="h-4 w-4 animate-spin" />
                        <span>Verifying...</span>
                      </div>
                    ) : (
                      "Verify OTP"
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Step 3: Enter New Password */}
            {forgotStep === "newPassword" && (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <p className="text-xs text-[#71717a] leading-relaxed">
                  OTP verified successfully! Please enter and confirm your new administrator password:
                </p>

                <div>
                  <label className="block text-sm font-semibold text-black mb-1.5">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="At least 6 characters"
                      className="h-12 w-full rounded-xl border border-[#ececf1] pl-4 pr-12 text-base outline-none focus:border-[#1b4a9c]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((v) => !v)}
                      className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#71717a] hover:text-[#18181b]"
                    >
                      {showNewPassword ? (
                        <FaEyeSlash className="h-[18px] w-[18px]" />
                      ) : (
                        <FaEye className="h-[18px] w-[18px]" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-black mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat new password"
                    className="h-12 w-full rounded-xl border border-[#ececf1] px-4 text-base outline-none focus:border-[#1b4a9c]"
                  />
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-[#18181b] hover:bg-[#3f3f46] px-5 text-center text-sm font-bold text-white transition-colors disabled:opacity-60"
                  >
                    {forgotLoading ? (
                      <div className="flex items-center gap-2">
                        <FaSpinner className="h-4 w-4 animate-spin" />
                        <span>Updating Password...</span>
                      </div>
                    ) : (
                      "Set New Password & Complete"
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
