import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { apiBaseUrl } from "../../shared/apiConfig";
import { getCustomerToken } from "../../shared/customerAuth";
import { useCustomerAuth } from "../../shared/CustomerAuthContext";

// Both URLs come from Botpress > Webchat > Deploy Settings > Embed code. They are public script
// URLs, not secrets. When they are not set, the chat widget is simply not shown.
const INJECT_URL = import.meta.env.VITE_BOTPRESS_INJECT_URL;
const CONFIG_URL = import.meta.env.VITE_BOTPRESS_CONFIG_URL;

const GUEST_KEY = "tramessy-chat-guest";

function guestSessionId() {
  let id = localStorage.getItem(GUEST_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(GUEST_KEY, id);
  }
  return id;
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`);
    if (existing) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Could not load ${src}`));
    document.body.appendChild(script);
  });
}

/**
 * Tells the Tramessy API which Botpress chat user this browser is. The customer is identified
 * by the backend from the Sanctum token; the browser never sends a customer id.
 */
async function identifyChatUser(language) {
  const user = await window.botpress?.getUser?.();
  if (!user?.id) return;

  const headers = { Accept: "application/json", "Content-Type": "application/json" };
  const token = getCustomerToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  await fetch(`${apiBaseUrl}/ai-chat/identify`, {
    method: "POST",
    headers,
    body: JSON.stringify({ botpressUserId: user.id, guestSessionId: guestSessionId(), language }),
  });
}

export default function BotpressChat() {
  const { i18n } = useTranslation();
  const { customer } = useCustomerAuth();
  const [ready, setReady] = useState(false);
  const language = i18n.language?.startsWith("bn") ? "bn" : "en";

  useEffect(() => {
    if (!INJECT_URL || !CONFIG_URL) return undefined;
    let cancelled = false;

    loadScript(INJECT_URL)
      .then(() => {
        window.botpress?.on?.("webchat:initialized", () => {
          if (!cancelled) setReady(true);
        });
        return loadScript(CONFIG_URL);
      })
      .catch(() => {
        // The website keeps working without the chat; WhatsApp and the contact page stay available.
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Link the chat to the signed-in customer, and pass the site language, whenever either changes.
  useEffect(() => {
    if (!ready) return;
    window.botpress
      ?.updateUser?.({ data: { language, signedIn: Boolean(customer) } })
      ?.catch?.(() => {});
    identifyChatUser(language).catch(() => {});
  }, [ready, language, customer]);

  return null;
}
