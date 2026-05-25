import { createServer } from "node:http";
import { readFile, writeFile, mkdir, stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { extname, join, normalize } from "node:path";
import { randomUUID } from "node:crypto";

const PORT = Number(process.env.PORT || 4173);
const ROOT = process.cwd();
const DATA_DIR = join(ROOT, "data");
const DB_FILE = join(DATA_DIR, "db.json");
const sessions = new Map();

const demoUsers = [
  { id: "u1", name: "José Irabien", email: "jose@jbholdings.com", password: "demo", roleId: "superadmin", status: "Activo" },
  { id: "u2", name: "Beatriz Sierra", email: "beatriz@jbholdings.com", password: "demo", roleId: "coceo", status: "Activo" },
  { id: "u3", name: "Paulina Castillo", email: "paulina@jbholdings.com", password: "demo", roleId: "finanzas", status: "Activo" },
  { id: "u4", name: "Alejandro Cortés", email: "alejandro@jbholdings.com", password: "demo", roleId: "data", status: "Activo" }
];

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml"
};

function sendJson(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(body));
}

function parseCookies(req) {
  return Object.fromEntries((req.headers.cookie || "").split(";").filter(Boolean).map((cookie) => {
    const [key, ...value] = cookie.trim().split("=");
    return [key, decodeURIComponent(value.join("="))];
  }));
}

function currentUser(req) {
  const sid = parseCookies(req).jb_holds_sid;
  return sid ? sessions.get(sid) : null;
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

async function readDb() {
  try {
    return normalizeDb(JSON.parse(await readFile(DB_FILE, "utf8")));
  } catch {
    return null;
  }
}

function normalizeDb(db) {
  if (!db) return db;
  db.roles ||= [];
  if (!db.roles.some((role) => role.id === "superadmin")) {
    db.roles.unshift({ id: "superadmin", name: "Super Administrador", description: "Puede modificar todo el sistema", permissions: "Todos" });
  }
  db.users ||= [];
  const jose = db.users.find((user) => user.email === "jose@jbholdings.com" || user.id === "u1");
  if (jose) {
    jose.roleId = "superadmin";
    jose.password ||= "demo";
    jose.status ||= "Activo";
    jose.specificPermissions = "Todos";
  }
  return db;
}

async function writeDb(state) {
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DB_FILE, JSON.stringify(state, null, 2));
}

async function handleApi(req, res) {
  if (req.url === "/api/login" && req.method === "POST") {
    const body = await readBody(req);
    const db = await readDb();
    const users = db?.users?.length ? db.users : demoUsers;
    const user = users.find((item) => item.email?.toLowerCase() === body.email?.toLowerCase());
    const expectedPassword = user?.password || (user?.id === "u1" ? process.env.JB_HOLDS_DEMO_PASSWORD || "demo" : "");
    const canEnter = user && user.status !== "Inactivo" && user.status !== "Pendiente" && body.password === expectedPassword;
    if (!canEnter) return sendJson(res, 401, { error: "invalid_credentials" });
    const sid = randomUUID();
    sessions.set(sid, { id: user.id, name: user.name, email: user.email, roleId: user.roleId });
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Set-Cookie": `jb_holds_sid=${sid}; HttpOnly; SameSite=Lax; Path=/`
    });
    res.end(JSON.stringify({ user: sessions.get(sid) }));
    return;
  }

  if (req.url === "/api/demo-login" && req.method === "POST") {
    const db = await readDb();
    const users = db?.users?.length ? db.users : demoUsers;
    const user = users.find((item) => item.email === "jose@jbholdings.com") || users[0];
    const sid = randomUUID();
    sessions.set(sid, { id: user.id, name: user.name, email: user.email, roleId: user.roleId });
    res.writeHead(200, {
      "Content-Type": "application/json; charset=utf-8",
      "Set-Cookie": `jb_holds_sid=${sid}; HttpOnly; SameSite=Lax; Path=/`
    });
    res.end(JSON.stringify({ user: sessions.get(sid) }));
    return;
  }

  if (req.url === "/api/logout" && req.method === "POST") {
    const sid = parseCookies(req).jb_holds_sid;
    if (sid) sessions.delete(sid);
    res.writeHead(204, { "Set-Cookie": "jb_holds_sid=; Max-Age=0; Path=/" });
    res.end();
    return;
  }

  const user = currentUser(req);
  if (!user) return sendJson(res, 401, { error: "not_authenticated" });

  if (req.url === "/api/session" && req.method === "GET") return sendJson(res, 200, { user });

  if (req.url === "/api/state" && req.method === "GET") {
    return sendJson(res, 200, { state: await readDb() });
  }

  if (req.url === "/api/state" && req.method === "PUT") {
    const body = await readBody(req);
    const db = await readDb();
    const roles = body.state?.roles || db?.roles || [];
    const role = roles.find((item) => item.id === user.roleId);
    const canEdit = user.roleId === "superadmin" || role?.permissions === "Todos" || role?.permissions?.includes("Editar");
    if (!canEdit) return sendJson(res, 403, { error: "forbidden" });
    await writeDb(body.state);
    return sendJson(res, 200, { ok: true });
  }

  return sendJson(res, 404, { error: "not_found" });
}

async function serveStatic(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const requested = url.pathname === "/" ? "/index.html" : decodeURIComponent(url.pathname);
  const filePath = normalize(join(ROOT, requested));
  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  try {
    const info = await stat(filePath);
    if (!info.isFile()) throw new Error("not_file");
    res.writeHead(200, { "Content-Type": mimeTypes[extname(filePath)] || "application/octet-stream" });
    createReadStream(filePath).pipe(res);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}

const server = createServer((req, res) => {
  if (req.url.startsWith("/api/")) {
    handleApi(req, res).catch((error) => sendJson(res, 500, { error: error.message }));
    return;
  }
  serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`JB Holds listo en http://localhost:${PORT}`);
});
