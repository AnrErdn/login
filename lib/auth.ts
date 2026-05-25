export interface User {
  email: string;
  firstName: string;
  lastName: string;
  school: string;
  passwordHash: string;
  salt: string;
  credentialId: string | null; // base64 WebAuthn rawId
}

export interface Session {
  email: string;
  firstName: string;
  lastName: string;
  school: string;
  hasCredential: boolean;
}

const USERS_KEY = "login_users";
const SESSION_KEY = "login_session";

export const getUsers = (): User[] =>
  typeof window === "undefined" ? [] : JSON.parse(localStorage.getItem(USERS_KEY) ?? "[]");

export const findUser = (email: string): User | undefined =>
  getUsers().find(u => u.email.toLowerCase() === email.toLowerCase());

export const saveUser = (user: User): void => {
  const rest = getUsers().filter(u => u.email.toLowerCase() !== user.email.toLowerCase());
  localStorage.setItem(USERS_KEY, JSON.stringify([...rest, user]));
};

export const getSession = (): Session | null => {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as Session) : null;
};

export const setSession = (user: User): Session => {
  const session: Session = {
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    school: user.school,
    hasCredential: user.credentialId !== null,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
};

export const clearSession = (): void => localStorage.removeItem(SESSION_KEY);

async function deriveKey(password: string, salt: Uint8Array<ArrayBuffer>): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 100_000, hash: "SHA-256" }, key, 256
  );
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

export async function createUser(
  data: Pick<User, "email" | "firstName" | "lastName" | "school"> & { password: string }
): Promise<User> {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt); // fills in-place; salt stays Uint8Array<ArrayBuffer>
  const user: User = {
    email: data.email, firstName: data.firstName,
    lastName: data.lastName, school: data.school,
    passwordHash: await deriveKey(data.password, salt),
    salt: btoa(String.fromCharCode(...salt)),
    credentialId: null,
  };
  saveUser(user);
  return user;
}

export async function verifyPassword(user: User, password: string): Promise<boolean> {
  // new Uint8Array(...) creates a fresh ArrayBuffer-backed array
  const salt = new Uint8Array(Uint8Array.from(atob(user.salt), c => c.charCodeAt(0)));
  return (await deriveKey(password, salt)) === user.passwordHash;
}
