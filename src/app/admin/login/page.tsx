import type { Metadata } from "next";
import { LogoMark } from "@/components/Logo";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-5 py-12">
      <div className="pointer-events-none absolute -top-40 -right-40 h-[30rem] w-[30rem] rounded-full bg-teal/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-[26rem] w-[26rem] rounded-full bg-coral/20 blur-3xl" />
      <div className="relative w-full max-w-sm">
        <div className="mb-8 flex flex-col items-center text-center text-cream">
          <LogoMark className="h-14 w-14" light />
          <h1 className="mt-4 font-display text-2xl font-bold">Centre Institut Physio</h1>
          <p className="mt-1 text-sm text-cream/60">Espace d&apos;administration</p>
        </div>
        <div className="rounded-3xl bg-cream p-7 shadow-2xl">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
