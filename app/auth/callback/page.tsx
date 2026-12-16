"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaArrowLeft, FaSpinner, FaTriangleExclamation } from "react-icons/fa6";
import { BACKEND_URL } from "../../dashboard/_lib/utils";
import { readSocialLogin } from "../../lib/social-login";

/* Google and GitHub send the admin back here with a one-time code */
export default function SocialCallbackPage() {
  const router = useRouter();
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (started.current) return; // the code works only once
    started.current = true;

    (async () => {
      const answer = readSocialLogin();
      if ("error" in answer) return setError(answer.error);
      try {
        const res = await fetch(`${BACKEND_URL}/api/admin/oauth/${answer.provider}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code: answer.code }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) return setError(data.message || "The login did not work. Please try again.");
        localStorage.setItem("adminToken", data.data.token);
        localStorage.setItem("adminUser", JSON.stringify(data.data.admin));
        router.replace("/dashboard");
      } catch {
        setError("Could not reach the server. Make sure the backend is running.");
      }
    })();
  }, [router]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f4f6fa] px-4">
      <div className="w-full max-w-[440px] rounded-[28px] border border-[#ececf1] bg-white p-9 text-center">
        {error ? (
          <>
            <FaTriangleExclamation className="mx-auto h-8 w-8 text-[#e0232f]" aria-hidden="true" />
            <h1 className="mt-4 text-xl font-semibold text-[#18181b]">Login did not work</h1>
            <p role="alert" className="mt-2 text-sm text-[#52525b]">{error}</p>
            <Link
              href="/"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[#1b4a9c] px-6 text-sm font-bold text-white transition-colors hover:bg-[#12326b]"
            >
              <FaArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to login
            </Link>
          </>
        ) : (
          <>
            <FaSpinner className="mx-auto h-8 w-8 animate-spin text-[#1b4a9c]" aria-hidden="true" />
            <h1 className="mt-4 text-xl font-semibold text-[#18181b]">Logging you in...</h1>
          </>
        )}
      </div>
    </main>
  );
}
