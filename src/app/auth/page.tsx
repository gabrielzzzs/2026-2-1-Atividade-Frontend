"use client";

import { ArrowLeft, ArrowRight, Quote } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { type AuthenticatedUser, saveAuthenticatedUser } from "@/lib/auth";

interface LoginResponse extends AuthenticatedUser {
  email: string;
}

function isLoginResponse(value: unknown): value is LoginResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const user = value as Record<string, unknown>;
  return (
    typeof user.id === "number" &&
    typeof user.username === "string" &&
    typeof user.firstName === "string" &&
    typeof user.lastName === "string" &&
    typeof user.image === "string" &&
    typeof user.accessToken === "string" &&
    typeof user.email === "string"
  );
}

function getErrorMessage(value: unknown): string | null {
  if (typeof value !== "object" || value === null || !("message" in value)) {
    return null;
  }

  return typeof value.message === "string" ? value.message : null;
}

export default function AuthPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");

    const normalizedUsername = username.trim();
    if (normalizedUsername.length < 3 || password.length < 6) {
      setErrorMessage("Informe um usuário e uma senha válidos.");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("https://dummyjson.com/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: normalizedUsername,
          password,
          expiresInMins: 30,
        }),
      });
      const result: unknown = await response.json();

      if (!response.ok) {
        setErrorMessage(
          getErrorMessage(result) ??
            "Não foi possível entrar. Confira seu usuário e sua senha.",
        );
        return;
      }

      if (!isLoginResponse(result)) {
        setErrorMessage("A resposta do serviço de autenticação está inválida.");
        return;
      }

      const user: AuthenticatedUser = {
        id: result.id,
        username: result.username,
        firstName: result.firstName,
        lastName: result.lastName,
        image: result.image,
        accessToken: result.accessToken,
      };

      saveAuthenticatedUser(user);
      router.push("/dashboard");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? `Não foi possível concluir o login: ${error.message}`
          : "Não foi possível concluir o login. Tente novamente.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f7f6f2] px-5 py-10 text-[#20231f]">
      <Link
        href="/"
        className="absolute top-7 left-6 inline-flex items-center gap-2 text-sm text-[#68736b] transition hover:text-[#264b3c] sm:left-10"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Voltar ao início
      </Link>

      <div className="grid w-full max-w-5xl items-center gap-12 lg:grid-cols-[1fr_0.85fr] lg:gap-20">
        <section className="hidden max-w-md lg:block">
          <div className="mb-8 flex size-12 items-center justify-center rounded-2xl bg-[#264b3c] text-white">
            <Quote aria-hidden="true" className="size-5 fill-current" />
          </div>
          <p className="text-sm font-medium tracking-[0.16em] text-[#668071] uppercase">
            Entrelinhas
          </p>
          <h1 className="mt-4 font-serif text-5xl leading-tight tracking-[-0.04em]">
            Cada palavra pode abrir um novo caminho.
          </h1>
          <p className="mt-5 text-base leading-7 text-[#777e78]">
            Entre para guardar suas citações favoritas em um só lugar.
          </p>
          <div className="mt-10 border-l-2 border-[#d6b17c] pl-5">
            <p className="font-serif text-xl italic text-[#526458]">
              “Conhecer a si mesmo é o começo de toda sabedoria.”
            </p>
            <p className="mt-3 text-xs text-[#8b928c]">Aristóteles</p>
          </div>
        </section>

        <Card className="w-full rounded-3xl border-[#e7e7e0] bg-white p-2 shadow-[0_24px_70px_-45px_rgba(38,75,60,0.3)]">
          <CardHeader className="px-7 pt-7 sm:px-9 sm:pt-9">
            <span className="mb-4 flex size-10 items-center justify-center rounded-xl bg-[#edf2ed] text-[#426752] lg:hidden">
              <Quote aria-hidden="true" className="size-4 fill-current" />
            </span>
            <CardTitle className="font-serif text-3xl tracking-tight">
              Boas-vindas
            </CardTitle>
            <CardDescription className="mt-2 text-sm leading-6">
              Acesse sua coleção de citações.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-7 pb-7 sm:px-9 sm:pb-9">
            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="space-y-2">
                <label
                  htmlFor="username"
                  className="flex items-center text-sm font-medium text-[#39433c]"
                >
                  Usuário
                </label>
                <Input
                  id="username"
                  name="username"
                  autoComplete="username"
                  placeholder="Digite seu usuário"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  minLength={3}
                  required
                  className="h-11 rounded-xl border-[#e0e4df] px-3.5"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="password"
                  className="flex items-center text-sm font-medium text-[#39433c]"
                >
                  Senha
                </label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Digite sua senha"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  minLength={6}
                  required
                  className="h-11 rounded-xl border-[#e0e4df] px-3.5"
                />
              </div>

              {errorMessage && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  {errorMessage}
                </p>
              )}

              <Button
                type="submit"
                disabled={isLoading}
                className="h-11 w-full rounded-xl bg-[#264b3c] text-white hover:bg-[#1d3d30]"
              >
                {isLoading ? "Entrando..." : "Entrar na minha coleção"}
                {!isLoading && <ArrowRight aria-hidden="true" />}
              </Button>
            </form>

            <p className="mt-6 rounded-xl bg-[#f6f7f4] px-4 py-3 text-xs leading-5 text-[#788079]">
              Conta de demonstração: <strong>emilys</strong> · senha:{" "}
              <strong>emilyspass</strong>
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
