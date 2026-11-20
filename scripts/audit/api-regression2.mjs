// Second pass with corrected paths/schemas.
const BASE = "http://localhost:3000";
async function main() {
  const login = await fetch(BASE + "/api/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "student@dataverse.academy", password: "Student123!" }),
  });
  const cookie = (login.headers.get("set-cookie") || "").split(";")[0];
  const H = { Cookie: cookie, "Content-Type": "application/json" };
  const out = [];
  const t = async (name, path, opts = {}) => {
    const res = await fetch(BASE + path, { headers: H, ...opts });
    const body = await res.text();
    let brief = body.slice(0, 110).replace(/\s+/g, " ");
    try { const d = JSON.parse(body); brief = `success=${d.success} ${Object.keys(d.data ?? {}).slice(0, 5).join(",")}`; } catch {}
    out.push(`${res.ok ? "PASS" : "FAIL"} ${name} [${res.status}] ${brief}`);
    return res;
  };

  await t("assessments-catalog", "/api/assessments/catalog?take=2");
  // AI: create conversation
  const convRes = await t("ai-conv-create", "/api/ai/conversations", {
    method: "POST", body: JSON.stringify({ title: "Audit test" }),
  });
  let convId = null;
  try { convId = (await convRes.clone().json()).data?.id; } catch {}
  if (convId) {
    await t("ai-conv-messages", `/api/ai/conversations/${convId}/messages`, {
      method: "POST", body: JSON.stringify({ content: "In one sentence: what is a Python variable?" }),
    });
    await t("ai-conv-get", `/api/ai/conversations/${convId}`);
    const del = await fetch(BASE + `/api/ai/conversations/${convId}`, { method: "DELETE", headers: H });
    out.push(`${del.ok ? "PASS" : "FAIL"} ai-conv-delete [${del.status}]`);
  }
  // notes with correct schema (content, not body)
  const noteRes = await t("note-create", "/api/notes", {
    method: "POST", body: JSON.stringify({ lessonId: "cmwoo6nkj001qvy9slsc1unom", content: "audit-test-note" }),
  });
  try {
    const noteId = (await noteRes.clone().json()).data?.id;
    if (noteId) {
      const del = await fetch(BASE + `/api/notes/${noteId}`, { method: "DELETE", headers: H });
      out.push(`${del.ok ? "PASS" : "FAIL"} note-delete [${del.status}]`);
    }
  } catch {}
  // admin overview as admin
  const adminLogin = await fetch(BASE + "/api/auth/login", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@dataverse.academy", password: "Admin123!" }),
  });
  const adminCookie = (adminLogin.headers.get("set-cookie") || "").split(";")[0];
  const adminRes = await fetch(BASE + "/api/admin/overview", { headers: { Cookie: adminCookie } });
  const adminBody = await adminRes.text();
  let brief = adminBody.slice(0, 110).replace(/\s+/g, " ");
  try { const d = JSON.parse(adminBody); brief = `success=${d.success} ${Object.keys(d.data ?? {}).slice(0, 8).join(",")}`; } catch {}
  out.push(`${adminRes.ok ? "PASS" : "FAIL"} admin-overview [${adminRes.status}] ${brief}`);
  // admin blocked as student
  const adminAsStudent = await fetch(BASE + "/api/admin/overview", { headers: H });
  out.push(`${adminAsStudent.status === 401 || adminAsStudent.status === 403 ? "PASS" : "FAIL"} admin-blocked-as-student [${adminAsStudent.status}]`);
  console.log(out.join("\n"));
}
main().catch(e => { console.error("HARNESS-ERROR", e.message); process.exit(1); });
