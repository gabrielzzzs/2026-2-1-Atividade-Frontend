import { ArrowUpRight, Quote } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#f7f6f2] text-[#20231f]">
      <header className="mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-7 sm:px-10">
        <Link
          href="/"
          className="flex items-center gap-2.5 font-semibold tracking-tight"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-[#264b3c] text-white">
            <Quote aria-hidden="true" className="size-4 fill-current" />
          </span>
          <span>Entrelinhas</span>
        </Link>
        <Button
          render={<Link href="/auth" />}
          variant="outline"
          className="h-10 rounded-full border-[#d9ded8] bg-transparent px-5 text-[#264b3c] hover:bg-white"
        >
          Entrar
          <ArrowUpRight aria-hidden="true" />
        </Button>
      </header>

      <section className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-14 px-6 py-16 sm:px-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20 lg:py-24">
        <div className="max-w-2xl">
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#dce3db] bg-white/70 px-4 py-2 text-xs font-medium tracking-[0.14em] text-[#527462] uppercase">
            <span className="size-1.5 rounded-full bg-[#628b70]" />
            Grandes vozes brasileiras
          </p>
          <h1 className="text-5xl leading-[1.08] font-medium tracking-[-0.055em] sm:text-6xl lg:text-7xl">
            Palavras que ficam.
            <span className="mt-2 block font-serif italic text-[#527462]">
              Ideias que inspiram.
            </span>
          </h1>
          <p className="mt-7 max-w-lg text-base leading-7 text-[#6d746e] sm:text-lg sm:leading-8">
            Reúna citações, descubra novas perspectivas e guarde as palavras que
            fazem sentido para você.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Button
              render={<Link href="/auth" />}
              className="h-12 rounded-full bg-[#264b3c] px-7 text-sm text-white hover:bg-[#1d3d30]"
            >
              Acessar minha coleção
              <ArrowUpRight aria-hidden="true" />
            </Button>
            <span className="text-sm text-[#858b85]">
              Feito por Gabriel Carrilho da Silva
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md">
          <div className="absolute -inset-5 rounded-[2rem] border border-[#e2e4dd] sm:-inset-7" />
          <article className="relative rounded-[1.5rem] bg-[#264b3c] p-8 text-white shadow-[0_24px_70px_-35px_rgba(38,75,60,0.65)] sm:p-11">
            <Quote
              aria-hidden="true"
              className="size-8 fill-[#d2aa70] text-[#d2aa70]"
            />
            <blockquote className="mt-8 font-serif text-3xl leading-snug tracking-[-0.025em] sm:text-4xl">
              “Ao vencedor, as batatas!”
            </blockquote>
            <div className="mt-10 flex items-center justify-between border-t border-white/15 pt-5">
              <div>
                <p className="text-sm font-medium">Machado de Assis</p>
                <p className="mt-1 text-xs text-white/55">
                  Escritor brasileiro
                </p>
              </div>
              <span className="rounded-full border border-white/20 px-3 py-1.5 text-xs text-white/65">
                01 / 01
              </span>
            </div>
          </article>
          <div className="absolute -right-3 -bottom-5 rounded-2xl border border-[#e5e5dd] bg-white px-4 py-3 shadow-sm sm:-right-8">
            <p className="text-xs text-[#8a918b]">Sua próxima ideia</p>
            <p className="mt-1 text-sm font-medium text-[#264b3c]">
              está por aqui ↗
            </p>
          </div>
        </div>
      </section>

      <footer className="mx-auto flex w-full max-w-7xl flex-col gap-2 border-t border-[#e5e6df] px-6 py-5 text-xs text-[#90958f] sm:flex-row sm:items-center sm:justify-between sm:px-10">
        <span>Uma coleção pessoal de citações e ideias.</span>
        <span>Atividade de Frontend · POS 2026</span>
      </footer>
    </main>
  );
}
