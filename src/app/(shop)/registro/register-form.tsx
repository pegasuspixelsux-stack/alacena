"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { TextInput } from "@astryxdesign/core/TextInput";
import { container, PageTitle } from "@/components/shop/screen";
import { Shell } from "@/components/shop/shell";
import { useAuth } from "@/lib/auth-context";
import { actions } from "@/lib/store";

export function RegisterForm() {
  const router = useRouter();
  const { startCustomerSession } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", phone: "" });
  const [error, setError] = useState("");
  const isValid = form.name.trim() !== "" && /^\S+@\S+\.\S+$/.test(form.email.trim()) && form.phone.trim() !== "";

  function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!isValid) return;
    const account = actions.registerAccount({
      name: form.name.trim(),
      email: form.email,
      phone: form.phone.trim(),
      status: "pendiente",
      tierId: "n1",
    });
    if (!account) return setError("Ese correo ya está registrado.");
    startCustomerSession(account.id);
    router.replace("/mayorista");
  }

  return (
    <Shell hasSearch={false}>
      <div className={container}>
        <PageTitle title="Inscribirse como Mayorista" backHref="/" />
        <form onSubmit={submit} className="flex max-w-md flex-col gap-4 rounded-2xl bg-card p-5 shadow-card">
          <TextInput label="Nombre del negocio" autoComplete="name" value={form.name} onChange={(name) => setForm({ ...form, name })} />
          <TextInput label="Correo" type="email" autoComplete="email" value={form.email} onChange={(email) => setForm({ ...form, email })} status={error ? { type: "error", message: error } : undefined} />
          <TextInput label="Teléfono / WhatsApp" type="tel" autoComplete="tel" value={form.phone} onChange={(phone) => setForm({ ...form, phone })} />
          <p className="text-sm text-quiet">Modo demostración: no se pide contraseña; para volver a entrar usa demo1234.</p>
          <Button type="submit" label="Enviar solicitud" variant="primary" size="lg" width="100%" isDisabled={!isValid} />
        </form>
      </div>
    </Shell>
  );
}
