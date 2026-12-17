"use client";

import {
  ArrowUpRight,
  LogOut,
  Pencil,
  Plus,
  Quote as QuoteIcon,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  type FormEvent,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  type AuthenticatedUser,
  clearAuthenticatedUser,
  getAuthenticatedUser,
} from "@/lib/auth";
import {
  brazilianAuthors,
  brazilianQuotes,
  getBrazilianAuthor,
  getStoredAuthors,
  getStoredQuotes,
  isBrazilianQuote,
  isQuotesResponse,
  type Quote,
  saveQuotes,
} from "@/lib/quotes";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [authors, setAuthors] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [quoteText, setQuoteText] = useState("");
  const [quoteAuthor, setQuoteAuthor] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formError, setFormError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const loadQuotes = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");

    try {
      const savedQuotes = getStoredQuotes();
      const response = await fetch("https://dummyjson.com/quotes?limit=30");
      const result: unknown = await response.json();

      if (!response.ok) {
        throw new Error(
          `O serviço de citações respondeu com status ${response.status}.`,
        );
      }

      if (!isQuotesResponse(result)) {
        throw new Error("O serviço de citações retornou dados inválidos.");
      }

      const apiBrazilianQuotes = result.quotes.filter(isBrazilianQuote);
      const collection =
        apiBrazilianQuotes.length > 0
          ? apiBrazilianQuotes
          : (savedQuotes ?? brazilianQuotes);

      saveQuotes(collection);
      setQuotes(collection);
      setAuthors(getStoredAuthors());
    } catch (error) {
      const savedQuotes = getStoredQuotes();
      const fallbackQuotes = savedQuotes ?? brazilianQuotes;
      setQuotes(fallbackQuotes);
      setAuthors(getStoredAuthors());

      if (savedQuotes === null) {
        saveQuotes(fallbackQuotes);
      }

      setLoadError(
        error instanceof Error
          ? `Não foi possível atualizar as citações brasileiras. Exibindo a cópia local: ${error.message}`
          : "Não foi possível atualizar as citações brasileiras. Exibindo a cópia local.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const authenticatedUser = getAuthenticatedUser();

    if (!authenticatedUser) {
      router.replace("/auth");
      return;
    }

    setUser(authenticatedUser);

    const savedQuotes = getStoredQuotes();
    if (savedQuotes) {
      setQuotes(savedQuotes);
      setAuthors(getStoredAuthors());
      setIsLoading(false);
      return;
    }

    void loadQuotes();
  }, [loadQuotes, router]);

  const visibleQuotes = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    if (!normalizedSearch) {
      return quotes;
    }

    return quotes.filter(
      (quote) =>
        quote.quote.toLocaleLowerCase().includes(normalizedSearch) ||
        quote.author.toLocaleLowerCase().includes(normalizedSearch),
    );
  }, [quotes, search]);

  function persistQuotes(updatedQuotes: Quote[]): boolean {
    try {
      saveQuotes(updatedQuotes);
      setQuotes(updatedQuotes);
      setAuthors(getStoredAuthors());
      return true;
    } catch (error) {
      setLoadError(
        error instanceof Error
          ? `Não foi possível salvar a coleção neste navegador: ${error.message}`
          : "Não foi possível salvar a coleção neste navegador.",
      );
      return false;
    }
  }

  function resetForm() {
    setQuoteText("");
    setQuoteAuthor("");
    setEditingId(null);
    setFormError("");
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const normalizedQuote = quoteText.trim();
    const normalizedAuthor = quoteAuthor.trim();
    const brazilianAuthor = getBrazilianAuthor(normalizedAuthor);
    if (normalizedQuote.length < 2 || !brazilianAuthor) {
      setFormError(
        "Informe a frase e escolha um dos autores brasileiros sugeridos.",
      );
      return;
    }

    let updatedQuotes: Quote[];
    if (editingId !== null) {
      updatedQuotes = quotes.map((quote) =>
        quote.id === editingId
          ? { ...quote, quote: normalizedQuote, author: brazilianAuthor }
          : quote,
      );
    } else {
      const nextId = Math.min(0, ...quotes.map((quote) => quote.id)) - 1;
      updatedQuotes = [
        { id: nextId, quote: normalizedQuote, author: brazilianAuthor },
        ...quotes,
      ];
    }

    if (persistQuotes(updatedQuotes)) {
      resetForm();
    }
  }

  function startEditing(quote: Quote) {
    setEditingId(quote.id);
    setQuoteText(quote.quote);
    setQuoteAuthor(quote.author);
    setFormError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleDelete(quote: Quote) {
    if (!window.confirm("Deseja apagar esta citação da sua coleção?")) {
      return;
    }

    const saved = persistQuotes(quotes.filter((item) => item.id !== quote.id));
    if (saved && editingId === quote.id) {
      resetForm();
    }
  }

  function handleLogout() {
    clearAuthenticatedUser();
    router.replace("/auth");
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f7f6f2] text-sm text-[#68736b]">
        Verificando sua sessão...
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#f7f6f2] text-[#20231f]">
      <header className="border-b border-[#e5e6df] bg-white/80">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-semibold tracking-tight"
          >
            <span className="flex size-9 items-center justify-center rounded-xl bg-[#264b3c] text-white">
              <QuoteIcon aria-hidden="true" className="size-4 fill-current" />
            </span>
            Entrelinhas
          </Link>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium">
                {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-[#8a918b]">Sua coleção</p>
            </div>
            <Button
              type="button"
              onClick={handleLogout}
              variant="outline"
              className="h-9 rounded-full border-[#d9ded8] bg-transparent px-3 text-[#526458]"
              aria-label="Sair da conta"
            >
              <LogOut aria-hidden="true" />
              <span className="hidden sm:inline">Sair</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <section className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-2 text-xs font-medium tracking-[0.15em] text-[#668071] uppercase">
              <Sparkles aria-hidden="true" className="size-3.5" />
              Citações brasileiras
            </p>
            <h1 className="mt-3 font-serif text-4xl tracking-[-0.04em] sm:text-5xl">
              Suas citações
            </h1>
            <p className="mt-3 text-sm text-[#7b827c]">
              {quotes.length}{" "}
              {quotes.length === 1 ? "frase salva" : "frases salvas"} na sua
              coleção
            </p>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search
              aria-hidden="true"
              className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-[#929992]"
            />
            <Input
              type="search"
              aria-label="Buscar citações"
              placeholder="Buscar frase ou autor..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-11 rounded-full border-[#e0e4df] bg-white pl-10"
            />
          </div>
        </section>

        {loadError && (
          <div
            role="alert"
            className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900 sm:flex-row sm:items-center"
          >
            <span>{loadError}</span>
            <Button
              type="button"
              variant="outline"
              onClick={() => void loadQuotes()}
              className="h-9 rounded-full border-amber-300 bg-transparent"
            >
              Tentar novamente
            </Button>
          </div>
        )}

        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,0.65fr)]">
          <section aria-label="Lista de citações">
            {isLoading ? (
              <div className="rounded-3xl border border-[#e5e6df] bg-white px-6 py-14 text-center text-sm text-[#7b827c]">
                Carregando citações...
              </div>
            ) : visibleQuotes.length > 0 ? (
              <div className="grid gap-4 sm:grid-cols-2">
                {visibleQuotes.map((quote, index) => (
                  <Card
                    key={quote.id}
                    className="rounded-3xl border-[#e7e7e0] bg-white shadow-[0_8px_30px_-25px_rgba(38,75,60,0.4)]"
                  >
                    <CardHeader className="px-6 pt-6">
                      <div className="flex items-center justify-between">
                        <span className="flex size-9 items-center justify-center rounded-xl bg-[#edf2ed] text-[#527462]">
                          <QuoteIcon
                            aria-hidden="true"
                            className="size-4 fill-current"
                          />
                        </span>
                        <span className="text-xs text-[#a2a8a2]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>
                    </CardHeader>
                    <CardContent className="px-6 pb-6">
                      <blockquote className="min-h-24 font-serif text-xl leading-relaxed tracking-[-0.02em] text-[#303a33]">
                        “{quote.quote}”
                      </blockquote>
                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#edf0eb] pt-4">
                        <CardDescription className="truncate font-medium text-[#718078]">
                          {quote.author}
                        </CardDescription>
                        <div className="flex shrink-0 items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => startEditing(quote)}
                            aria-label={`Editar citação de ${quote.author}`}
                            className="size-8 rounded-full text-[#718078] hover:text-[#264b3c]"
                          >
                            <Pencil aria-hidden="true" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDelete(quote)}
                            aria-label={`Apagar citação de ${quote.author}`}
                            className="size-8 rounded-full text-[#9b7772] hover:bg-red-50 hover:text-red-700"
                          >
                            <Trash2 aria-hidden="true" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-[#d9ded8] bg-white/60 px-6 py-14 text-center">
                <p className="font-serif text-xl text-[#48564d]">
                  {search
                    ? "Nenhuma citação encontrada."
                    : "Sua coleção está vazia."}
                </p>
                <p className="mt-2 text-sm text-[#858c86]">
                  {search
                    ? "Experimente buscar por outro termo."
                    : "Adicione sua primeira frase usando o formulário."}
                </p>
              </div>
            )}
          </section>

          <Card className="order-first rounded-3xl border-[#e7e7e0] bg-white shadow-[0_8px_30px_-25px_rgba(38,75,60,0.4)] lg:order-last">
            <CardHeader className="px-6 pt-6">
              <CardTitle className="font-serif text-2xl tracking-tight">
                {editingId === null ? "Nova citação" : "Editar citação"}
              </CardTitle>
              <CardDescription className="mt-1 leading-6">
                {editingId === null
                  ? "Guarde uma frase que vale a pena lembrar."
                  : "Atualize a frase ou o nome do autor."}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-6 pb-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <label
                    htmlFor="quote"
                    className="flex items-center text-sm font-medium text-[#39433c]"
                  >
                    Frase
                  </label>
                  <textarea
                    id="quote"
                    name="quote"
                    required
                    minLength={2}
                    rows={4}
                    value={quoteText}
                    onChange={(event) => setQuoteText(event.target.value)}
                    placeholder="Escreva sua citação..."
                    className="flex w-full min-w-0 resize-y rounded-xl border border-[#e0e4df] bg-transparent px-3.5 py-3 text-base outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="author"
                    className="flex items-center text-sm font-medium text-[#39433c]"
                  >
                    Autor brasileiro
                  </label>
                  <Input
                    id="author"
                    name="author"
                    required
                    minLength={2}
                    list="quote-authors"
                    value={quoteAuthor}
                    onChange={(event) => setQuoteAuthor(event.target.value)}
                    placeholder="Escolha um autor brasileiro"
                    className="h-11 rounded-xl border-[#e0e4df] px-3.5"
                  />
                  <datalist id="quote-authors">
                    {[...new Set([...authors, ...brazilianAuthors])].map(
                      (author) => (
                        <option key={author} value={author} />
                      ),
                    )}
                  </datalist>
                  <p className="text-xs leading-5 text-[#8a918b]">
                    Use um dos nomes brasileiros da lista de sugestões.
                  </p>
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"
                  >
                    {formError}
                  </p>
                )}

                <div className="flex gap-2">
                  <Button
                    type="submit"
                    className="h-11 flex-1 rounded-xl bg-[#264b3c] text-white hover:bg-[#1d3d30]"
                  >
                    {editingId === null ? (
                      <>
                        <Plus aria-hidden="true" />
                        Adicionar citação
                      </>
                    ) : (
                      <>
                        <ArrowUpRight aria-hidden="true" />
                        Salvar alterações
                      </>
                    )}
                  </Button>
                  {editingId !== null && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={resetForm}
                      className="h-11 rounded-xl border-[#d9ded8]"
                    >
                      Cancelar
                    </Button>
                  )}
                </div>
              </form>
            </CardContent>
          </Card>
        </div>

        <footer className="mt-12 border-t border-[#e5e6df] pt-5 text-xs text-[#929992]">
          DummyJSON consultado e filtrado para autores brasileiros · Coleção
          salva neste navegador
        </footer>
      </div>
    </main>
  );
}
