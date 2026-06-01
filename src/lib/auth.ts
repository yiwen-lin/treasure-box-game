// localStorage 帳號邏輯:註冊、登入、登出與目前使用者查詢。
// ⚠️ 僅供本機學習用途——資料存在瀏覽器,開 DevTools 即可看到/竄改,並非真正安全的後端認證。

const USERS_KEY = 'treasure_users';
const SESSION_KEY = 'treasure_session';

export interface User {
  username: string;
  salt: string;
  passwordHash: string;
  createdAt: number;
}

export interface AuthResult {
  ok: boolean;
  error?: string;
}

// 讀取所有使用者;input: 無;output: User[](解析失敗回傳空陣列)。
function readUsers(): User[] {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    return raw ? (JSON.parse(raw) as User[]) : [];
  } catch {
    return [];
  }
}

// 寫入所有使用者;input: User[];output: 無。
function writeUsers(users: User[]): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// 產生隨機 salt 的 hex 字串;input: 無;output: 16 bytes 的 hex 字串。
function generateSalt(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

// 將 salt+password 以 SHA-256 雜湊;input: 明文密碼與 salt;output: Promise<hex 字串>。
export async function hashPassword(password: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(salt + password);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

// 註冊新帳號;input: username、password;output: Promise<AuthResult>(成功 ok:true,失敗附 error)。
export async function registerUser(username: string, password: string): Promise<AuthResult> {
  const name = username.trim();
  if (!name || !password) return { ok: false, error: '帳號與密碼皆不可為空' };

  const users = readUsers();
  if (users.some((u) => u.username.toLowerCase() === name.toLowerCase())) {
    return { ok: false, error: '此帳號已存在' };
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);
  users.push({ username: name, salt, passwordHash, createdAt: Date.now() });
  writeUsers(users);
  localStorage.setItem(SESSION_KEY, name);
  return { ok: true };
}

// 登入既有帳號;input: username、password;output: Promise<AuthResult>,成功時寫入 session。
export async function loginUser(username: string, password: string): Promise<AuthResult> {
  const name = username.trim();
  if (!name || !password) return { ok: false, error: '帳號與密碼皆不可為空' };

  const user = readUsers().find((u) => u.username.toLowerCase() === name.toLowerCase());
  if (!user) return { ok: false, error: '帳號不存在' };

  const passwordHash = await hashPassword(password, user.salt);
  if (passwordHash !== user.passwordHash) return { ok: false, error: '密碼錯誤' };

  localStorage.setItem(SESSION_KEY, user.username);
  return { ok: true };
}

// 登出目前使用者;input: 無;output: 無(移除 session)。
export function logout(): void {
  localStorage.removeItem(SESSION_KEY);
}

// 取得目前登入的使用者名稱;input: 無;output: string | null。
export function getCurrentUser(): string | null {
  return localStorage.getItem(SESSION_KEY);
}
