export type Provider = "google" | "github";

const STATE_KEY = "adminOauthState";

const SETTINGS = {
  google: {
    name: "Google",
    envName: "NEXT_PUBLIC_GOOGLE_CLIENT_ID",
    clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
    url: "https://accounts.google.com/o/oauth2/v2/auth",
    params: { response_type: "code", scope: "openid email profile", prompt: "select_account" },
  },
  github: {
    name: "GitHub",
    envName: "NEXT_PUBLIC_GITHUB_CLIENT_ID",
    clientId: process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID,
    url: "https://github.com/login/oauth/authorize",
    params: { scope: "read:user user:email", allow_signup: "false" },
  },
};

/* Sends the browser to Google or GitHub. Returns a message when that login is not set up yet. */
export function startSocialLogin(provider: Provider): string | null {
  const { name, envName, clientId, url, params } = SETTINGS[provider];
  if (!clientId) return `${name} login is not set up yet. Add ${envName} to adminpenal/.env.`;

  // The random part proves on return that this browser started the login
  const state = `${provider}.${crypto.randomUUID()}`;
  sessionStorage.setItem(STATE_KEY, state);

  const query = new URLSearchParams({
    ...params,
    client_id: clientId,
    redirect_uri: `${window.location.origin}/auth/callback`,
    state,
  });
  window.location.assign(`${url}?${query}`);
  return null;
}

/* Reads the answer in the address after coming back. The saved state works only once. */
export function readSocialLogin(): { provider: Provider; code: string } | { error: string } {
  const query = new URLSearchParams(window.location.search);
  const saved = sessionStorage.getItem(STATE_KEY);
  sessionStorage.removeItem(STATE_KEY);

  if (query.get("error")) return { error: "The login was cancelled." };
  const code = query.get("code");
  if (!code || !saved || query.get("state") !== saved) {
    return { error: "This login link is not valid any more. Please log in again." };
  }
  return { provider: saved.split(".")[0] as Provider, code };
}
