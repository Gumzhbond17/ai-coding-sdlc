"use client";

import { useState } from "react";

const lockIcon = (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
);

// Front-end validation is UX only. The real endpoint must re-validate,
// hash the password (bcrypt/argon2), rate-limit and check CSRF.
export default function SignupForm() {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const email = form.elements.namedItem("email") as HTMLInputElement;
    const pass = form.elements.namedItem("password") as HTMLInputElement;
    const pass2 = form.elements.namedItem("password_confirmation") as HTMLInputElement;

    const fail = (text: string, field: HTMLInputElement) => {
      setMsg({ ok: false, text });
      field.focus();
    };

    if (!email.checkValidity() || !email.value.trim()) return fail("Please enter a valid email.", email);
    if (pass.value.length < 8) return fail("Password must be at least 8 characters.", pass);
    if (pass.value !== pass2.value) return fail("Passwords do not match.", pass2);

    // Demo only: never log or store the password client-side.
    form.reset();
    setMsg({ ok: true, text: "Thanks! Check your inbox for your 15% code." });
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="field">
        <label className="sr-only" htmlFor="suEmail">Email</label>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
        <input id="suEmail" name="email" type="email" placeholder="youremail@domain.com" autoComplete="email" maxLength={254} required />
      </div>
      <div className="field">
        <label className="sr-only" htmlFor="suPass">Password</label>
        {lockIcon}
        <input id="suPass" name="password" type="password" placeholder="Password" autoComplete="new-password" minLength={8} maxLength={128} required />
      </div>
      <div className="field">
        <label className="sr-only" htmlFor="suPass2">Re-type password</label>
        {lockIcon}
        <input id="suPass2" name="password_confirmation" type="password" placeholder="Re-type Password" autoComplete="new-password" minLength={8} maxLength={128} required />
      </div>
      <button type="submit" className="btn-primary">Register Now</button>
      <p className={`form-msg${msg ? (msg.ok ? " ok" : " err") : ""}`} role="status">{msg?.text}</p>
    </form>
  );
}
