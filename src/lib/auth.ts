import { User, StoredUser } from '@/types';

const USERS_KEY = 'pacman_users';
const SESSION_KEY = 'pacman_session';

function getUsers(): StoredUser[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(USERS_KEY);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

function saveUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function hashPassword(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return 'h_' + Math.abs(hash).toString(36);
}

export function signup(
  username: string,
  password: string,
  displayName: string,
  avatarColor: string
): { user?: User; error?: string } {
  const users = getUsers();

  if (users.find(u => u.username.toLowerCase() === username.toLowerCase())) {
    return { error: 'Username already taken' };
  }

  const newUser: StoredUser = {
    id: crypto.randomUUID(),
    username: username.toLowerCase(),
    displayName,
    avatarColor,
    createdAt: Date.now(),
    passwordHash: hashPassword(password),
  };

  users.push(newUser);
  saveUsers(users);

  const { passwordHash: _, ...user } = newUser;
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return { user };
}

export function login(
  username: string,
  password: string
): { user?: User; error?: string } {
  const users = getUsers();
  const stored = users.find(u => u.username === username.toLowerCase());
  if (!stored) return { error: 'User not found' };
  if (stored.passwordHash !== hashPassword(password)) return { error: 'Incorrect password' };

  const { passwordHash: _, ...user } = stored;
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  return { user };
}

export function logout() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(SESSION_KEY);
  }
}

export function getCurrentUser(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const data = localStorage.getItem(SESSION_KEY);
    return data ? JSON.parse(data) : null;
  } catch { return null; }
}
