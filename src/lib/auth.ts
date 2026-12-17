export interface AuthenticatedUser {
  id: number;
  username: string;
  firstName: string;
  lastName: string;
  image: string;
  accessToken: string;
}

const storageKey = "entrelinhas-user";

function isAuthenticatedUser(value: unknown): value is AuthenticatedUser {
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
    typeof user.accessToken === "string"
  );
}

export function saveAuthenticatedUser(user: AuthenticatedUser): void {
  window.localStorage.setItem(storageKey, JSON.stringify(user));
}

export function getAuthenticatedUser(): AuthenticatedUser | null {
  const storedUser = window.localStorage.getItem(storageKey);

  if (!storedUser) {
    return null;
  }

  try {
    const parsedUser: unknown = JSON.parse(storedUser);

    if (isAuthenticatedUser(parsedUser)) {
      return parsedUser;
    }

    console.warn("Os dados de autenticação armazenados são inválidos.");
    window.localStorage.removeItem(storageKey);
    return null;
  } catch (error) {
    console.error(
      "Não foi possível ler os dados de autenticação armazenados.",
      error,
    );
    window.localStorage.removeItem(storageKey);
    return null;
  }
}

export function clearAuthenticatedUser(): void {
  window.localStorage.removeItem(storageKey);
}
