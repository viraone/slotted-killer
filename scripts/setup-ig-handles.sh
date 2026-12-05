#!/bin/bash
# Puts the ig-handles function live and gives NoCap Edit its secret. Run it yourself: it changes the live
# open mic app. The secret is made here, never printed, and stored in two places only: the app's Supabase
# secrets and ~/.config/nocap-edit/handles.json on this Mac. Running it again replaces the secret.
set -euo pipefail

REF="ldodkbdzljfpbnzrpxpu"
URL="https://$REF.supabase.co/functions/v1/ig-handles"
CONFIG="$HOME/.config/nocap-edit/handles.json"

cd "$(dirname "$0")/.."
umask 077
TEMP="$(mktemp -d)"
trap 'rm -rf "$TEMP"' EXIT

KEY="$(openssl rand -hex 32)"
printf 'IG_HANDLES_KEY=%s\n' "$KEY" > "$TEMP/secret.env"

echo "1/3 Saving the secret in Supabase..."
supabase secrets set --env-file "$TEMP/secret.env" --project-ref "$REF" > /dev/null

echo "2/3 Putting the ig-handles function live..."
supabase functions deploy ig-handles --project-ref "$REF" --no-verify-jwt --use-api

echo "3/3 Telling NoCap Edit where to ask..."
mkdir -p "$(dirname "$CONFIG")"
printf '{ "url": "%s", "key": "%s" }\n' "$URL" "$KEY" > "$CONFIG"
chmod 600 "$CONFIG"

# A new secret takes a few seconds to reach the function.
sleep 10
printf 'x-handles-key: %s\n' "$KEY" | curl -sS --max-time 30 -H @- "$URL" |
  python3 -I -c 'import json,sys
answer = json.load(sys.stdin)
if "people" not in answer: sys.exit("It answered: %s" % answer.get("error", answer))
print("Done. %d handles available%s." % (len(answer["people"]), " (one of the lists could not be read)" if answer.get("partial") else ""))'
