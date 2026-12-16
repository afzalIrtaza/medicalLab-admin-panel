"use client";

import { FaGithub } from "react-icons/fa6";
import { FcGoogle } from "react-icons/fc";
import { startSocialLogin, type Provider } from "../lib/social-login";

const PROVIDERS: { id: Provider; label: string; Icon: typeof FaGithub }[] = [
  { id: "google", label: "Continue with Google", Icon: FcGoogle },
  { id: "github", label: "Continue with GitHub", Icon: FaGithub },
];

export default function SocialLogin({ onError }: { onError: (message: string) => void }) {
  return (
    <>
      <div className="my-5 flex items-center gap-3 text-xs text-[#71717a]">
        <span className="h-px flex-1 bg-[#ececf1]" />
        or
        <span className="h-px flex-1 bg-[#ececf1]" />
      </div>
      <div className="grid gap-3">
        {PROVIDERS.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              const problem = startSocialLogin(id);
              if (problem) onError(problem);
            }}
            className="flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-full border border-[#dcdce4] bg-white px-5 text-base font-semibold text-[#18181b] transition-colors hover:border-[#1b4a9c] hover:bg-[#f4f6fa]"
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
    </>
  );
}
