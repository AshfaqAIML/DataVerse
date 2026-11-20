const BASE = "http://localhost:3000";
async function main() {
  const login = await fetch(BASE + "/api/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "student@dataverse.academy", password: "Student123!" }),
  });
  const cookie = (login.headers.get("set-cookie") || "").split(";")[0];
  const H = { Cookie: cookie, "Content-Type": "application/json" };
  const convRes = await fetch(BASE + "/api/ai/conversations", { method: "POST", headers: H, body: JSON.stringify({ title: "Audit test 2" }) });
  const conv = await convRes.json();
  const convId = conv?.data?.id;
  console.log("conv-create:", convRes.status, convId ? "ok" : JSON.stringify(conv).slice(0, 120));
  if (!convId) return;
  const msgRes = await fetch(BASE + `/api/ai/conversations/${convId}/messages`, {
    method: "POST", headers: H, body: JSON.stringify({ content: "In one short sentence: what is a Python variable?" }),
  });
  const msgText = await msgRes.text();
  console.log("ai-message:", msgRes.status, msgText.slice(0, 220).replace(/\s+/g, " "));
  const getRes = await fetch(BASE + `/api/ai/conversations/${convId}`, { headers: H });
  const getJson = await getRes.json();
  console.log("conv-get:", getRes.status, "messages:", getJson?.data?.messages?.length ?? "n/a");
  const del = await fetch(BASE + `/api/ai/conversations/${convId}`, { method: "DELETE", headers: H });
  console.log("conv-delete:", del.status);
}
main().catch(e => { console.error("ERR", e.message); process.exit(1); });
