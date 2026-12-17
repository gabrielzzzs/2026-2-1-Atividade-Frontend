export interface Quote {
  id: number;
  quote: string;
  author: string;
}

const quotesStorageKey = "entrelinhas-quotes";
const authorsStorageKey = "entrelinhas-authors";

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
      return parsedQuotes;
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
  window.localStorage.setItem(quotesStorageKey, JSON.stringify(quotes));

  const storedAuthors = getStoredAuthors();
  const authors = new Set(storedAuthors);
  for (const quote of quotes) {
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
      return parsedAuthors;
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
