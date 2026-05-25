"use client";

import { useState, useEffect } from "react";
import AuthCard from "@/components/AuthCard";
import WelcomeScreen from "@/components/WelcomeScreen";
import { getSession, type Session } from "@/lib/auth";
import { isPlatformAuthAvailable } from "@/lib/webauthn";

export default function Page() {
  const [session, setSession] = useState<Session | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [biometricAvail, setBiometricAvail] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setSession(getSession());
    isPlatformAuthAvailable().then(setBiometricAvail);
    setReady(true);
  }, []);

  // Prevent hydration mismatch — localStorage is client-only
  if (!ready) return null;

  return (
    <main className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
      {session ? (
        <WelcomeScreen
          session={session}
          isNew={isNew}
          biometricAvail={biometricAvail}
          onSignOut={() => { setSession(null); setIsNew(false); }}
        />
      ) : (
        <AuthCard
          onAuth={(s, newUser) => { setSession(s); setIsNew(newUser); }}
        />
      )}
    </main>
  );
}
