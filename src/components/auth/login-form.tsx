"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";

/** The one sign-in screen behind /login, /admin/login and /driver/login. */
export function LoginForm({
  title,
  subtitle,
  identifier,
  secretLabel,
  hint,
  registerLink,
  onSubmit,
}: {
  title: string;
  subtitle: string;
  identifier: { label: string; type: "email" | "tel"; initial: string };
  secretLabel: string;
  hint: string;
  registerLink?: { href: string; label: string };
  /** Returns false when the credentials don't match. */
  onSubmit: (id: string, secret: string) => boolean;
}) {
  const [id, setId] = useState(identifier.initial);
  const [secret, setSecret] = useState("");
  const [hasFailed, setFailed] = useState(false);

  return (
    <main className="on-dark flex min-h-dvh flex-col justify-end bg-ink md:items-center md:justify-center md:p-8">
      <div className="w-full md:max-w-md">
        <div className="px-6 pt-[calc(3rem+env(safe-area-inset-top,0px))] pb-10 text-card md:pt-0">
          <h1 className="text-4xl leading-tight font-extrabold tracking-tight">{title}</h1>
          <p className="mt-3 text-card/70">{subtitle}</p>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const ok = onSubmit(id, secret);
            setFailed(!ok);
            if (ok) setSecret("");
          }}
          className="flex flex-col gap-4 rounded-t-[2rem] bg-card px-6 pt-8 pb-[calc(2rem+env(safe-area-inset-bottom,0px))] text-ink md:rounded-[2rem]"
        >
          <TextInput label={identifier.label} type={identifier.type} autoComplete={identifier.type} value={id} onChange={setId} />
          <TextInput label={secretLabel} type="password" autoComplete="current-password" value={secret} onChange={setSecret} status={hasFailed ? { type: "error", message: "Los datos no coinciden." } : undefined} />
          <Button type="submit" label="Entrar" variant="primary" size="lg" width="100%" />
          <p className="text-sm text-quiet">{hint}</p>
          {registerLink && (
            <Link href={registerLink.href} className="text-center text-sm font-semibold text-brand-text">{registerLink.label}</Link>
          )}
          <Link href="/" className="text-center text-sm font-semibold text-brand-text">Volver a la tienda</Link>
        </form>
      </div>
    </main>
  );
}
