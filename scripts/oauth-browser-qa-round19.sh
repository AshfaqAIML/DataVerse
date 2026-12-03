#!/usr/bin/env bash
# Round 19 Google sign-in QA against the PRODUCTION server.
#
# Doctrine as Rounds 13-18: QA the standalone build, never the dev server.
# What can be proven here without a real Google account:
#   A. GET /api/auth/google        -> 307 to accounts.google.com, state cookie set
#   B. callback ?error=access_denied -> /?authError=google_cancelled
#   C. callback with wrong/absent state -> /?authError=google_state
#   D. callback with matching state but a fake code -> real Google rejects the
#      exchange -> /?authError=google_failed (proves plumbing to Google's door)
#   E. the auth dialog shows "Continue with Google"
#   F. ?authError=google_state renders the friendly banner and scrubs the URL
# The genuine consent round-trip (real Google account) is the one honest gap.
set -u
cd /home/z/my-project

# The standalone server does not auto-load .env on this runtime —
# source it explicitly so the Google OAuth env reaches the server.
set -a
[ -f .env ] && source .env
set +a

OUT=scratch/oauth-qa-round19
rm -rf "$OUT"
mkdir -p "$OUT"

PORT=3119
NODE_ENV=production PORT=$PORT HOSTNAME=127.0.0.1 bun .next/standalone/server.js >/tmp/oauth-qa19-server.log 2>&1 &
SRV=$!

code=000
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w "%{http_code}" "http://127.0.0.1:$PORT/" 2>/dev/null || true)
  [ "$code" = "200" ] && break
  sleep 1
done
echo "production server: $code (after ${i}s)"
[ "$code" != "200" ] && { cat /tmp/oauth-qa19-server.log; exit 1; }

JAR="$OUT/cookies.txt"

echo "--- A. initiation redirects to Google with state ---"
curl -s -o /dev/null -c "$JAR" -w "status=%{http_code} redirect=%{redirect_url}\n" \
  "http://127.0.0.1:$PORT/api/auth/google" | tee "$OUT/A-initiation.txt"
LOC=$(curl -s -o /dev/null -c "$JAR" -w "%{redirect_url}" "http://127.0.0.1:$PORT/api/auth/google")
echo "location=$LOC" >> "$OUT/A-initiation.txt"
echo "$LOC" | grep -q "https://accounts.google.com/o/oauth2/v2/auth" && echo "A1 ok: goes to accounts.google.com"
echo "$LOC" | grep -q "state=" && echo "A2 ok: carries state"
echo "$LOC" | grep -q "response_type=code" && echo "A3 ok: code flow"
grep -q "dva_google_state" "$JAR" && echo "A4 ok: state cookie set (httpOnly)"

STATE=$(grep dva_google_state "$JAR" | awk '{print $NF}')
echo "state=<captured, ${#STATE} chars>"

echo "--- B. user cancelled on the consent screen ---"
curl -s -o /dev/null -b "$JAR" -w "status=%{http_code} to=%{redirect_url}\n" \
  "http://127.0.0.1:$PORT/api/auth/google/callback?error=access_denied&state=$STATE"

echo "--- C. state mismatch (no cookie) ---"
curl -s -o /dev/null -w "status=%{http_code} to=%{redirect_url}\n" \
  "http://127.0.0.1:$PORT/api/auth/google/callback?code=fake&state=forged"

echo "--- C2. state mismatch (wrong cookie) ---"
curl -s -o /dev/null -b "$JAR" -w "status=%{http_code} to=%{redirect_url}\n" \
  "http://127.0.0.1:$PORT/api/auth/google/callback?code=fake&state=not-the-state"

echo "--- D. matching state, fake code: real Google must reject it ---"
curl -s -o /dev/null -b "$JAR" -w "status=%{http_code} to=%{redirect_url}\n" \
  "http://127.0.0.1:$PORT/api/auth/google/callback?code=fake-code-xyz&state=$STATE"

echo "--- E. the auth dialog offers Google ---"
agent-browser open "http://127.0.0.1:$PORT/" >/dev/null 2>&1
sleep 4
agent-browser screenshot "$OUT/01-home.png" >/dev/null 2>&1
# open the sign-in dialog from the header account control
agent-browser eval "document.querySelector('[data-auth-open], header button[aria-label*=ign in], a[href*=sign]')?.click(); 'clicked'" >/dev/null 2>&1
sleep 1.5
# fall back: any element whose text mentions Sign in, else the account button
agent-browser eval "
  const c=[...document.querySelectorAll('button,a')].find(e=>/sign in|log in/i.test(e.textContent)&&e.offsetParent);
  if(c){c.click();'opened'}else{'no-trigger-found'}
" 2>/dev/null | tail -1
sleep 1.5
agent-browser screenshot "$OUT/02-auth-dialog.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -qi "Continue with Google" \
  && echo "E1 ok: dialog shows Continue with Google" \
  || echo "E1 FAIL: button text not found"

echo "--- F. authError banner renders and the URL is scrubbed ---"
agent-browser open "http://127.0.0.1:$PORT/?authError=google_state" >/dev/null 2>&1
sleep 3
agent-browser screenshot "$OUT/03-banner-error.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -qi "expired or looked unsafe" \
  && echo "F1 ok: friendly state-mismatch banner shown" \
  || echo "F1 FAIL: banner text not found"
URLNOW=$(agent-browser eval "location.pathname + location.search" 2>/dev/null | tail -1)
echo "url-after-load=$URLNOW"
[ "$URLNOW" = "/" ] && echo "F2 ok: search param scrubbed" || echo "F2 check: params still present ($URLNOW)"

agent-browser open "http://127.0.0.1:$PORT/?authed=google" >/dev/null 2>&1
sleep 2.5
agent-browser screenshot "$OUT/04-banner-ok.png" >/dev/null 2>&1
agent-browser get text "body" 2>/dev/null | grep -qi "Signed in with Google" \
  && echo "F3 ok: welcome banner shown (cosmetic copy only — no session fabricated)" \
  || echo "F3 FAIL: welcome banner not found"

echo "--- server log tail (auth events) ---"
rg -i "google" /tmp/oauth-qa19-server.log | tail -5 || echo "(no google lines in server log)"

kill $SRV 2>/dev/null
echo "QA complete — captures in $OUT"
