const BASE = "http://localhost:3000";
const login = await fetch(BASE + "/api/auth/login", {
  method: "POST", headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "student@dataverse.academy", password: "Student123!" }),
});
const cookie = (login.headers.get("set-cookie") || "").split(";")[0];
const H = { Cookie: cookie, "Content-Type": "application/json" };
// find a lesson that isn't completed yet: use any lesson id different from the completed one
const lessons = await (await fetch(BASE + "/api/lessons?take=5", { headers: H })).json();
const items = lessons.data;
const target = items.find(l => l.id !== "cmwoo6nkj001qvy9slsc1unom") || items[0];
const res = await fetch(BASE + "/api/progress", { method: "POST", headers: H, body: JSON.stringify({ lessonId: target.id, status: "COMPLETED" }) });
const body = await res.text();
console.log("progress-post:", res.status, body.slice(0, 160).replace(/\s+/g, " "));
// check list reflects it
const list = await (await fetch(BASE + "/api/progress", { headers: H })).json();
console.log("progress-list:", list.success, "entries:", Array.isArray(list.data) ? list.data.length : Object.keys(list.data || {}).length);
