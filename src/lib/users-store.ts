import { list, put } from "@vercel/blob";
import { useBlobStorage } from "@/lib/blob-json-store";
import type { User, UserRole } from "@/types/user";

const BLOB_PATH = "data/users.json";

let memoryCache: User[] | null = null;
let persistQueue: Promise<void> = Promise.resolve();

function getMemoryCache(): User[] {
  if (!memoryCache) memoryCache = [];
  return memoryCache;
}

function setMemoryCache(users: User[]) {
  memoryCache = users;
}

function normalizeUser(user: User): User {
  return {
    ...user,
    role: user.role ?? (user.memberId ? "architect" : "demander"),
  };
}

async function loadFromBlob(): Promise<User[] | null> {
  if (!useBlobStorage()) return null;

  try {
    const { blobs } = await list({ prefix: "data/users", limit: 1 });
    const blob = blobs[0];
    if (!blob?.url) return null;

    const response = await fetch(blob.url, { cache: "no-store" });
    if (!response.ok) return null;

    const data = (await response.json()) as User[];
    return Array.isArray(data) ? data.map(normalizeUser) : null;
  } catch (error) {
    console.error("Failed to load users from Blob:", error);
    return null;
  }
}

async function saveToBlob(users: User[]) {
  if (!useBlobStorage()) return;

  await put(BLOB_PATH, JSON.stringify(users), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType: "application/json",
  });
}

async function loadUsers(): Promise<User[]> {
  const fromBlob = await loadFromBlob();
  if (fromBlob) {
    setMemoryCache(fromBlob);
    return fromBlob;
  }
  return getMemoryCache().map(normalizeUser);
}

async function persistUsers(users: User[]) {
  setMemoryCache(users);
  persistQueue = persistQueue.then(() => saveToBlob(users));
  await persistQueue;
}

export async function getUserByEmail(loginEmail: string): Promise<User | undefined> {
  const users = await loadUsers();
  const normalized = loginEmail.trim().toLowerCase();
  return users.find((u) => u.loginEmail === normalized);
}

export async function getUserById(id: string): Promise<User | undefined> {
  const users = await loadUsers();
  return users.find((u) => u.id === id);
}

export async function getUserByMemberId(memberId: string): Promise<User | undefined> {
  const users = await loadUsers();
  return users.find((u) => u.memberId === memberId);
}

export async function createUser(input: {
  id?: string;
  loginEmail: string;
  passwordHash: string;
  role: UserRole;
  memberId?: string;
  displayName?: string;
  company?: string;
}): Promise<User> {
  const users = await loadUsers();
  const normalized = input.loginEmail.trim().toLowerCase();
  if (users.some((u) => u.loginEmail === normalized)) {
    throw new Error("该邮箱已注册");
  }

  const user: User = {
    id: input.id ?? crypto.randomUUID(),
    loginEmail: normalized,
    passwordHash: input.passwordHash,
    role: input.role,
    memberId: input.memberId,
    displayName: input.displayName?.trim(),
    company: input.company?.trim(),
    createdAt: new Date().toISOString(),
  };

  await persistUsers([user, ...users]);
  return user;
}
