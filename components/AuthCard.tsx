"use client";

import { useState, useEffect } from "react";
import ProgressiveForm, { type Step } from "./ProgressiveForm";
import {
  findUser, createUser, verifyPassword, setSession, saveUser, type Session,
} from "@/lib/auth";
import { isPlatformAuthAvailable, registerPasskey, authenticatePasskey } from "@/lib/webauthn";

interface Props {
  onAuth: (session: Session, isNew: boolean) => void;
}

const FingerprintIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12a10 10 0 0 1 10-10 10 10 0 0 1 10 10" />
    <path d="M6 12a6 6 0 0 1 12 0" />
    <path d="M10 12a2 2 0 0 1 4 0c0 4-2 8-2 8" />
    <path d="M9.7 16.7C7 17.5 5.5 20 6 21" />
  </svg>
);

export default function AuthCard({ onAuth }: Props) {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [school, setSchool] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [biometric, setBiometric] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { isPlatformAuthAvailable().then(setBiometric); }, []);

  const proceed = async () => {
    setError("");
    setLoading(true);
    try {
      if (step === "email") {
        setStep(findUser(email) ? "signin" : "signup");
        return;
      }
      if (step === "signin") {
        const user = findUser(email);
        if (!user) { setError("No account found for this email."); return; }
        if (!(await verifyPassword(user, password))) { setError("Incorrect password."); return; }
        onAuth(setSession(user), false);
        return;
      }
      // signup
      if (findUser(email)) { setError("Already registered — sign in instead."); setStep("signin"); return; }
      let user = await createUser({ email, firstName, lastName, school, password });
      if (biometric) {
        try {
          const credId = await registerPasskey(email, `${firstName} ${lastName}`);
          const updated = { ...user, credentialId: credId };
          saveUser(updated);
          user = updated;
        } catch { /* user skipped the biometric prompt */ }
      }
      onAuth(setSession(user), true);
    } finally {
      setLoading(false);
    }
  };

  const biometricSignIn = async () => {
    setError("");
    const targetUser = step === "signin" ? findUser(email) : null;
    const result = await authenticatePasskey(targetUser?.credentialId ?? undefined);
    if (!result) { setError("Biometric sign-in failed or was cancelled."); return; }
    const resolvedEmail = result === "ok" ? email : result;
    const user = findUser(resolvedEmail);
    if (!user) { setError("No account linked to this passkey."); return; }
    onAuth(setSession(user), false);
  };

  // Show biometric at email step (discoverable) or signin step (if user has a passkey)
  const showBiometric = biometric && (
    step === "email" || (step === "signin" && !!findUser(email)?.credentialId)
  );

  const title = step === "signin" ? "Welcome back." : step === "signup" ? "Create account." : "Sign in.";
  const subtitle = step === "email" ? "Enter your email to continue."
    : step === "signin" ? "Enter your password to sign in."
    : "Fill in your details to get started.";

  return (
    <div className="w-full max-w-sm bg-zinc-50 border border-zinc-200 rounded-2xl p-8 shadow-sm">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-zinc-900 tracking-tight">{title}</h1>
        <p className="text-sm font-mono text-zinc-500 mt-0.5">{subtitle}</p>
      </div>

      <form onSubmit={e => { e.preventDefault(); void proceed(); }}>
        <ProgressiveForm
          step={step} email={email} password={password}
          firstName={firstName} lastName={lastName} school={school}
          showPassword={showPassword} rememberMe={rememberMe}
          onEmail={setEmail} onPassword={setPassword}
          onFirstName={setFirstName} onLastName={setLastName} onSchool={setSchool}
          onTogglePassword={() => setShowPassword(p => !p)}
          onToggleRemember={() => setRememberMe(p => !p)}
        />
        {error && <p className="mt-3 text-xs font-mono text-red-500">{error}</p>}
        <button type="submit" disabled={!email.includes("@") || loading}
          className="mt-4 w-full bg-zinc-900 text-zinc-50 text-sm font-mono py-2.5 rounded-lg hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
          {loading ? "Please wait…" : step === "email" ? "Continue →" : step === "signin" ? "Sign in" : "Create account"}
        </button>
      </form>

      {showBiometric && (
        <>
          <div className="flex items-center gap-2 my-4">
            <div className="h-px flex-1 bg-zinc-200" />
            <span className="text-xs font-mono text-zinc-400">or</span>
            <div className="h-px flex-1 bg-zinc-200" />
          </div>
          <button type="button" onClick={() => void biometricSignIn()}
            className="w-full flex items-center justify-center gap-2 border border-zinc-300 text-zinc-600 text-sm font-mono py-2.5 rounded-lg hover:bg-zinc-100 transition-colors">
            <FingerprintIcon /> Sign in with Face ID / Touch ID
          </button>
        </>
      )}

      {step !== "email" && (
        <button type="button" onClick={() => { setStep("email"); setPassword(""); setError(""); }}
          className="mt-4 w-full text-center text-xs font-mono text-zinc-400 hover:text-zinc-600 transition-colors">
          ← Use a different email
        </button>
      )}
    </div>
  );
}
