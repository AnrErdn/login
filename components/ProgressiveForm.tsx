"use client";

import React from "react";

export type Step = "email" | "signin" | "signup";

export interface FormProps {
  step: Step;
  email: string; password: string; firstName: string;
  lastName: string; school: string; showPassword: boolean; rememberMe: boolean;
  onEmail: (v: string) => void; onPassword: (v: string) => void;
  onFirstName: (v: string) => void; onLastName: (v: string) => void;
  onSchool: (v: string) => void; onTogglePassword: () => void;
  onToggleRemember: () => void;
}

const inp =
  "w-full font-mono text-sm bg-white border border-zinc-300 rounded-lg px-3 py-2.5 outline-none " +
  "focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500/20 transition-colors placeholder:text-zinc-400 text-zinc-900";
const lbl = "block text-[11px] font-mono uppercase tracking-widest text-zinc-400 mb-1.5";

const EyeIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" />
  </svg>
);

const EyeOffIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
    <path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
    <line x1="2" y1="2" x2="22" y2="22" />
  </svg>
);

function Reveal({ show, children }: { show: boolean; children: React.ReactNode }) {
  return (
    <div
      className="overflow-hidden transition-all duration-200 ease-out"
      style={{ maxHeight: show ? "480px" : "0", opacity: show ? 1 : 0, pointerEvents: show ? "auto" : "none" }}
    >
      <div className="pt-3">{children}</div>
    </div>
  );
}

export default function ProgressiveForm({
  step, email, password, firstName, lastName, school,
  showPassword, rememberMe,
  onEmail, onPassword, onFirstName, onLastName, onSchool,
  onTogglePassword, onToggleRemember,
}: FormProps) {
  return (
    <div>
      <div>
        <label className={lbl}>Email</label>
        <input
          type="email" value={email} onChange={e => onEmail(e.target.value)}
          placeholder="you@example.com" autoComplete="email"
          readOnly={step !== "email"}
          className={`${inp} ${step !== "email" ? "bg-zinc-100 text-zinc-500 cursor-default" : ""}`}
        />
      </div>

      <Reveal show={step === "signup"}>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={lbl}>First name</label>
              <input type="text" value={firstName} onChange={e => onFirstName(e.target.value)} placeholder="Ada" autoComplete="given-name" className={inp} />
            </div>
            <div>
              <label className={lbl}>Last name</label>
              <input type="text" value={lastName} onChange={e => onLastName(e.target.value)} placeholder="Lovelace" autoComplete="family-name" className={inp} />
            </div>
          </div>
          <div>
            <label className={lbl}>School</label>
            <input type="text" value={school} onChange={e => onSchool(e.target.value)} placeholder="e.g. MIT" className={inp} />
          </div>
        </div>
      </Reveal>

      <Reveal show={step !== "email"}>
        <div>
          <label className={lbl}>Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"} value={password}
              onChange={e => onPassword(e.target.value)} placeholder="••••••••"
              autoComplete={step === "signup" ? "new-password" : "current-password"}
              className={`${inp} pr-10`}
            />
            <button type="button" onClick={onTogglePassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 transition-colors">
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
        </div>
      </Reveal>

      <Reveal show={step !== "email"}>
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input type="checkbox" checked={rememberMe} onChange={onToggleRemember} className="w-4 h-4 accent-zinc-700" />
          <span className="text-xs font-mono text-zinc-500">Remember me</span>
        </label>
      </Reveal>
    </div>
  );
}
