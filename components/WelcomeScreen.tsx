"use client";

import { useState } from "react";
import { clearSession, findUser, saveUser, setSession, type Session } from "@/lib/auth";
import { registerPasskey } from "@/lib/webauthn";

interface Props {
  session: Session;
  isNew: boolean;
  biometricAvail: boolean;
  onSignOut: () => void;
}

export default function WelcomeScreen({ session, isNew, biometricAvail, onSignOut }: Props) {
  const [settingUp, setSettingUp] = useState(false);
  const [credDone, setCredDone] = useState(session.hasCredential);
  const [msg, setMsg] = useState("");

  const initials = ((session.firstName[0] ?? "") + (session.lastName[0] ?? "")).toUpperCase();

  const handleSetupPasskey = async () => {
    setSettingUp(true);
    setMsg("");
    try {
      const credId = await registerPasskey(
        session.email,
        `${session.firstName} ${session.lastName}`
      );
      const user = findUser(session.email);
      if (user) {
        const updated = { ...user, credentialId: credId };
        saveUser(updated);
        setSession(updated);
      }
      setCredDone(true);
      setMsg("Face ID / Touch ID is set up.");
    } catch {
      setMsg("Setup cancelled.");
    } finally {
      setSettingUp(false);
    }
  };

  const rows: [string, string][] = [
    ["Name", `${session.firstName} ${session.lastName}`],
    ["School", session.school || "—"],
    ["Email", session.email],
  ];

  return (
    <div className="w-full max-w-sm bg-zinc-50 border border-zinc-200 rounded-2xl p-8 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-11 h-11 rounded-full bg-zinc-900 flex items-center justify-center font-mono text-sm font-medium text-zinc-50 shrink-0">
          {initials}
        </div>
        <div>
          <p className="text-lg font-semibold text-zinc-900 tracking-tight leading-tight">
            {isNew ? "Account created." : "Welcome back."}
          </p>
          <p className="text-sm font-mono text-zinc-500">
            {session.firstName} {session.lastName}
          </p>
        </div>
      </div>

      <div className="border border-zinc-200 rounded-lg overflow-hidden mb-5">
        {rows.map(([label, value], i) => (
          <div key={label}
            className={`flex items-center justify-between px-3 py-2.5 ${i < rows.length - 1 ? "border-b border-zinc-100" : ""}`}>
            <span className="text-[11px] font-mono uppercase tracking-widest text-zinc-400 shrink-0">{label}</span>
            <span className="text-sm font-mono text-zinc-700 truncate ml-4 text-right">{value}</span>
          </div>
        ))}
      </div>

      {biometricAvail && !credDone && (
        <button onClick={() => void handleSetupPasskey()} disabled={settingUp}
          className="w-full mb-2 bg-zinc-900 text-zinc-50 text-sm font-mono py-2.5 rounded-lg hover:bg-zinc-700 disabled:opacity-50 transition-colors">
          {settingUp ? "Setting up…" : "Set up Face ID / Touch ID"}
        </button>
      )}
      {msg && <p className="text-xs font-mono text-zinc-500 text-center mb-2">{msg}</p>}

      <button onClick={() => { clearSession(); onSignOut(); }}
        className="w-full border border-zinc-300 text-zinc-600 text-sm font-mono py-2.5 rounded-lg hover:bg-zinc-100 transition-colors">
        Sign out
      </button>
    </div>
  );
}
