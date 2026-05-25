const toBase64 = (buf: ArrayBuffer) =>
  btoa(String.fromCharCode(...new Uint8Array(buf)));

const fromBase64 = (b64: string) =>
  Uint8Array.from(atob(b64), c => c.charCodeAt(0)).buffer;

export async function isPlatformAuthAvailable(): Promise<boolean> {
  if (typeof window === "undefined" || !window.PublicKeyCredential) return false;
  return PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(() => false);
}

/** Register a new passkey for the user. Returns base64 rawId. */
export async function registerPasskey(email: string, displayName: string): Promise<string> {
  const cred = await navigator.credentials.create({
    publicKey: {
      challenge: crypto.getRandomValues(new Uint8Array(32)),
      rp: { name: "Login App", id: window.location.hostname },
      user: {
        id: new TextEncoder().encode(email),
        name: email,
        displayName,
      },
      pubKeyCredParams: [
        { type: "public-key", alg: -7 },   // ES256
        { type: "public-key", alg: -257 },  // RS256
      ],
      authenticatorSelection: {
        authenticatorAttachment: "platform",
        userVerification: "required",
      },
      timeout: 60_000,
    },
  }) as PublicKeyCredential | null;

  if (!cred) throw new Error("Credential creation returned null.");
  return toBase64(cred.rawId);
}

/**
 * Authenticate with a passkey.
 * - Pass credentialId to target a specific user (sign-in step).
 * - Pass undefined for a discoverable-credential picker (email step).
 * Returns the email decoded from userHandle (discoverable) or "ok" (targeted).
 * Returns null on failure / cancel.
 */
export async function authenticatePasskey(credentialId?: string): Promise<string | null> {
  try {
    const allowCredentials: PublicKeyCredentialDescriptor[] = credentialId
      ? [{ id: fromBase64(credentialId), type: "public-key" }]
      : [];

    const cred = await navigator.credentials.get({
      publicKey: {
        challenge: crypto.getRandomValues(new Uint8Array(32)),
        timeout: 60_000,
        userVerification: "required",
        rpId: window.location.hostname,
        allowCredentials,
      },
    }) as PublicKeyCredential | null;

    if (!cred) return null;

    // Discoverable credential: decode email from userHandle
    if (!credentialId) {
      const handle = (cred.response as AuthenticatorAssertionResponse).userHandle;
      return handle ? new TextDecoder().decode(handle) : null;
    }

    return "ok";
  } catch {
    return null;
  }
}
