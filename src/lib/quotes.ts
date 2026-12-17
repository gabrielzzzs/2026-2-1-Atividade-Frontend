export interface Quote {
  id: number;
  quote: string;
  author: string;
}

export const brazilianQuotes: Quote[] = [
  {
    id: -1,
    quote: "Ao vencedor, as batatas!",
    author: "Machado de Assis",
  },
  {
    id: -2,
    quote:
      "Não tive filhos, não transmiti a nenhuma criatura o legado da nossa miséria.",
    author: "Machado de Assis",
  },
  {
    id: -3,
    quote: "O sertanejo é, antes de tudo, um forte.",
    author: "Euclides da Cunha",
  },
  {
    id: -4,
    quote:
      "Justiça atrasada não é justiça, senão injustiça qualificada e manifesta.",
    author: "Rui Barbosa",
  },
  {
    id: -5,
    quote: "A praça! A praça é do povo\nComo o céu é do condor!",
    author: "Castro Alves",
  },
];

export const brazilianAuthors = [
  ...new Set(brazilianQuotes.map((quote) => quote.author)),
];

const quotesStorageKey = "entrelinhas-quotes";
const authorsStorageKey = "entrelinhas-authors";

function normalizeAuthor(author: string): string {
  return author
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase();
}

export function getBrazilianAuthor(author: string): string | null {
  const normalizedAuthor = normalizeAuthor(author);
  return (
    brazilianAuthors.find(
      (knownAuthor) => normalizeAuthor(knownAuthor) === normalizedAuthor,
    ) ?? null
  );
}

export function isBrazilianQuote(quote: Quote): boolean {
  return getBrazilianAuthor(quote.author) !== null;
}

function isQuote(value: unknown): value is Quote {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const quote = value as Record<string, unknown>;
  return (
    typeof quote.id === "number" &&
    typeof quote.quote === "string" &&
    typeof quote.author === "string"
  );
}

export function getStoredQuotes(): Quote[] | null {
  const storedQuotes = window.localStorage.getItem(quotesStorageKey);

  if (!storedQuotes) {
    return null;
  }

  try {
    const parsedQuotes: unknown = JSON.parse(storedQuotes);

    if (Array.isArray(parsedQuotes) && parsedQuotes.every(isQuote)) {
      const brazilianOnly = parsedQuotes.filter(isBrazilianQuote);

      if (parsedQuotes.length > 0 && brazilianOnly.length === 0) {
        window.localStorage.removeItem(quotesStorageKey);
        return null;
      }

      if (brazilianOnly.length !== parsedQuotes.length) {
        window.localStorage.setItem(
          quotesStorageKey,
          JSON.stringify(brazilianOnly),
        );
      }

      return brazilianOnly;
    }

    console.warn("A lista de citações armazenada é inválida.");
    window.localStorage.removeItem(quotesStorageKey);
    return null;
  } catch (error) {
    console.error("Não foi possível ler as citações armazenadas.", error);
    window.localStorage.removeItem(quotesStorageKey);
    return null;
  }
}

export function saveQuotes(quotes: Quote[]): void {
  const brazilianOnly = quotes.map((quote) => {
    const author = getBrazilianAuthor(quote.author);
    if (!author) {
      throw new Error(
        "A coleção aceita somente autores brasileiros conhecidos.",
      );
    }

    return { ...quote, author };
  });
  window.localStorage.setItem(quotesStorageKey, JSON.stringify(brazilianOnly));

  const storedAuthors = getStoredAuthors();
  const authors = new Set(storedAuthors);
  for (const quote of brazilianOnly) {
    authors.add(quote.author);
  }
  window.localStorage.setItem(
    authorsStorageKey,
    JSON.stringify(
      [...authors].sort((first, second) => first.localeCompare(second)),
    ),
  );
}

export function getStoredAuthors(): string[] {
  const storedAuthors = window.localStorage.getItem(authorsStorageKey);

  if (!storedAuthors) {
    return [];
  }

  try {
    const parsedAuthors: unknown = JSON.parse(storedAuthors);

    if (
      Array.isArray(parsedAuthors) &&
      parsedAuthors.every((author) => typeof author === "string")
    ) {
      return [
        ...new Set(
          parsedAuthors
            .map((author) => getBrazilianAuthor(author))
            .filter((author): author is string => author !== null),
        ),
      ];
    }

    console.warn("A lista de autores armazenada é inválida.");
    window.localStorage.removeItem(authorsStorageKey);
    return [];
  } catch (error) {
    console.error("Não foi possível ler os autores armazenados.", error);
    window.localStorage.removeItem(authorsStorageKey);
    return [];
  }
}

export function isQuotesResponse(value: unknown): value is { quotes: Quote[] } {
  if (typeof value !== "object" || value === null || !("quotes" in value)) {
    return false;
  }

  return Array.isArray(value.quotes) && value.quotes.every(isQuote);
}
