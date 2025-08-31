import type { Database } from "sql.js";
import initSqlJs from "sql.js/dist/sql-wasm.js";
import wasmUrl from "sql.js/dist/sql-wasm.wasm?url";
import { v4 as uuid } from "uuid";
import type { Chat, Role } from "./types";

const DB_KEY = "chatgpt-lite.sqlite";

/**
 * Loads/saves the SQLite DB from/to localStorage as a Base64 string.
 * For bigger datasets, consider IndexedDB. This keeps it simple.
 */
function loadDBBytes(): Uint8Array | null {
  const b64 = localStorage.getItem(DB_KEY);
  if (!b64) return null;
  const binaryString = atob(b64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
  return bytes;
}
function saveDBBytes(db: Database) {
  const bytes = db.export();
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  const b64 = btoa(binary);
  localStorage.setItem(DB_KEY, b64);
}

let dbPromise: Promise<Database> | null = null;

export async function getDB(): Promise<Database> {
  if (!dbPromise) {
    dbPromise = (async () => {
      // Use the Vite-bundled wasm URL (no CDN)
      const SQL = await initSqlJs({
        locateFile: () => wasmUrl,
      });
      const bytes = loadDBBytes();
      const db = bytes ? new SQL.Database(bytes) : new SQL.Database();
      bootstrap(db);
      return db;
    })();
  }
  return dbPromise;
}

function bootstrap(db: Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS chats (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      updated_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      chat_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY(chat_id) REFERENCES chats(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_messages_chat ON messages(chat_id, created_at);
  `);
  saveDBBytes(db);
}

// Chat ops
export async function createChat(title: string): Promise<Chat> {
  const db = await getDB();
  const id = uuid();
  const now = Date.now();
  db.run(
    "INSERT INTO chats (id, title, created_at, updated_at) VALUES (?, ?, ?, ?)",
    [id, title, now, now]
  );
  saveDBBytes(db);
  return { id, title, created_at: now, updated_at: now };
}

export async function updateChatTitle(chatId: string, title: string) {
  const db = await getDB();
  const now = Date.now();
  db.run("UPDATE chats SET title=?, updated_at=? WHERE id=?", [title, now, chatId]);
  saveDBBytes(db);
}

export async function touchChat(chatId: string) {
  const db = await getDB();
  const now = Date.now();
  db.run("UPDATE chats SET updated_at=? WHERE id=?", [now, chatId]);
  saveDBBytes(db);
}

export async function listChats(): Promise<Chat[]> {
  const db = await getDB();
  const res = db.exec("SELECT * FROM chats ORDER BY updated_at DESC");
  if (!res[0]) return [];
  const rows = res[0].values as any[];
  return rows.map(([id, title, created_at, updated_at]) => ({
    id,
    title,
    created_at,
    updated_at
  }));
}

export async function deleteChat(chatId: string) {
  const db = await getDB();
  db.run("DELETE FROM messages WHERE chat_id=?", [chatId]);
  db.run("DELETE FROM chats WHERE id=?", [chatId]);
  saveDBBytes(db);
}

// Message ops
export async function addMessage(chatId: string, role: Role, content: string) {
  const db = await getDB();
  const id = uuid();
  const now = Date.now();
  db.run(
    "INSERT INTO messages (id, chat_id, role, content, created_at) VALUES (?, ?, ?, ?, ?)",
    [id, chatId, role, content, now]
  );
  await touchChat(chatId);
  saveDBBytes(db);
}

export async function getMessages(chatId: string) {
  const db = await getDB();
  // ✅ Use named parameter binding supported by sql.js
  const res = db.exec(
    `SELECT id, chat_id, role, content, created_at
     FROM messages
     WHERE chat_id = $id
     ORDER BY created_at ASC`,
    { $id: chatId }
  );

  if (!res[0]) return [];
  const rows = res[0].values as any[];
  return rows.map(([id, chat_id, role, content, created_at]) => ({
    id,
    chat_id,
    role,
    content,
    created_at
  }));
}
