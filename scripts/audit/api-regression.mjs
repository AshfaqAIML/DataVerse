// Functional regression: API-level checks with the student session cookie.
const BASE = "http://localhost:3000";
const COOKIE = "dataverse_session=student"; // placeholder, replaced below

async function j(path, opts = {}, raw = false) {
  const res = await fetch(BASE + path, { credentials: "include", headers: { "Content-Type": "application/json" }, ...opts });
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch { data = text.slice(0, 120); }
  return { status: res.status, ok: res.ok, data };
}

async function main() {
  // 1. login to get a fresh cookie jar (use cookie header manually)
  const login = await fetch(BASE + "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "student@dataverse.academy", password: "Student123!" }),
  });
  const setCookie = login.headers.get("set-cookie") || "";
  const cookie = setCookie.split(";")[0];
  console.log("1. login:", login.status, cookie ? "cookie-ok" : "NO-COOKIE");

  const auth = { Cookie: cookie };

  const results = [];
  const t = async (name, path, opts = {}) => {
    try {
      const res = await fetch(BASE + path, { headers: { ...auth, "Content-Type": "application/json" }, ...opts });
      const body = await res.text();
      let brief = body.slice(0, 100);
      try { const d = JSON.parse(body); brief = d.success !== undefined ? `success=${d.success} keys=${Object.keys(d.data || d).slice(0, 6).join(",")}` : brief; } catch {}
      results.push(`${res.ok ? "PASS" : "FAIL"} ${name} [${res.status}] ${brief}`);
    } catch (e) {
      results.push(`FAIL ${name} ${e.message.slice(0, 60)}`);
    }
  };

  await t("2. me", "/api/me");
  await t("3. session", "/api/auth/session");
  await t("4. courses", "/api/courses?take=2");
  await t("5. lessons list", "/api/lessons?take=2");
  await t("6. assessments", "/api/assessments?take=2");
  await t("7. progress overview", "/api/analytics/dashboard");
  await t("8. notes list", "/api/notes");
  await t("9. bookmarks list", "/api/bookmarks");
  await t("10. search", "/api/search?q=python&limit=3");
  await t("11. achievements", "/api/achievements");
  await t("12. notifications", "/api/notifications");
  await t("13. certificates", "/api/certificates");
  await t("14. enrollments", "/api/enrollments");

  // 15. AI tutor - create/ask (may not exist; catch gracefully)
  const aiRes = await fetch(BASE + "/api/ai/chat", {
    method: "POST",
    headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({ message: "What is a variable?" }),
  });
  const aiBody = (await aiRes.text()).slice(0, 150);
  results.push(`${aiRes.ok ? "PASS" : `WARN(${aiRes.status})`} 15. ai-chat ${aiBody}`);

  // 16. note create + delete
  const noteCreate = await fetch(BASE + "/api/notes", {
    method: "POST",
    headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({ lessonId: "cmwoo6nkj001qvy9slsc1unom", body: "audit-test-note" }),
  });
  const noteBody = await noteCreate.text();
  results.push(`${noteCreate.ok ? "PASS" : "FAIL"} 16. note-create [${noteCreate.status}] ${noteBody.slice(0, 90)}`);
  try {
    const noteId = JSON.parse(noteBody).data?.id;
    if (noteId) {
      const del = await fetch(BASE + `/api/notes/${noteId}`, { method: "DELETE", headers: auth });
      results.push(`${del.ok ? "PASS" : "FAIL"} 16b. note-delete [${del.status}]`);
    }
  } catch {}

  // 17. bookmark toggle (create then remove)
  const bm = await fetch(BASE + "/api/bookmarks", {
    method: "POST",
    headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({ lessonId: "cmwoo6nkj001qvy9slsc1unom" }),
  });
  results.push(`${bm.ok ? "PASS" : `WARN(${bm.status})`} 17. bookmark-toggle ${(await bm.text()).slice(0, 80)}`);

  // 18. admin endpoints as STUDENT (should be 401/403 — negative test)
  const adminAsStudent = await fetch(BASE + "/api/admin/users?take=1", { headers: auth });
  results.push(`${adminAsStudent.status === 401 || adminAsStudent.status === 403 ? "PASS" : "FAIL"} 18. admin-as-student blocked [${adminAsStudent.status}]`);

  console.log(results.join("\n"));

  // 19. admin login + admin endpoint
  const adminLogin = await fetch(BASE + "/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@dataverse.academy", password: "Admin123!" }),
  });
  const adminCookie = (adminLogin.headers.get("set-cookie") || "").split(";")[0];
  const adminUsers = await fetch(BASE + "/api/admin/users?take=1", { headers: { Cookie: adminCookie } });
  results.push(`${adminUsers.ok ? "PASS" : "FAIL"} 19. admin-users [${adminUsers.status}] ${(await adminUsers.text()).slice(0, 90)}`);
  console.log(results[results.length - 1]);
}

main().catch(e => { console.error("HARNESS-ERROR", e.message); process.exit(1); });
