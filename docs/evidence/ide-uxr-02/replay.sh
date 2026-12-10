#!/bin/bash
set -euo pipefail
mode="$1"
work="$2"
stage="$3"
engine="$4"
here="$(cd "$(dirname "$0")" && pwd)"
export UXR_MODE="$mode" UXR_PROOF="$work"
export XDG_CONFIG_HOME="$work/config" XDG_CACHE_HOME="$work/cache" XDG_DATA_HOME="$work/data"
if [[ "$mode" == full ]]; then
  mkdir "$work"
  mkdir -p "$XDG_DATA_HOME/godot/app_userdata/Estragon IDE Proof"
  printf '%s\n' '{"check_updates":false,"theme":"Light","desktop":{"normal":[48,48,1440,900],"display_scale":1}}' > "$XDG_DATA_HOME/godot/app_userdata/Estragon IDE Proof/preferences.json"
  node --input-type=module - "$stage/IDE host/toolchains.json" "$work/github-response.json" <<'NODE'
import {readFileSync, writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
const [, , bundled, response] = process.argv;
const original = readFileSync(bundled);
const data = JSON.parse(original.toString());
if (data.revision !== 2) throw new Error("Expected the exact reviewed catalog");
const sha = createHash("sha1").update("blob " + original.length + String.fromCharCode(0)).update(original).digest("hex");
writeFileSync(response, JSON.stringify({path:"catalog/toolchains.json", type:"file", encoding:"base64", sha, size:original.length, content:original.toString("base64")}));
data.revision = 1;
data.sdks = data.sdks.filter(row => row.tag === "v0.1.0-beta.61");
data.pairs = data.pairs.filter(row => row.sdk === "v0.1.0-beta.61");
writeFileSync(bundled, JSON.stringify(data));
NODE
  sha256sum "$engine" "$stage/IDE host/src/generated/Workspace.gd" "$stage/bootstrap/estragon.zip" > "$work/host.sha256"
elif [[ "$mode" == tampered ]]; then
  cache_entry="$XDG_CACHE_HOME/estragon-ide/compatibility/0000000002.json"
  cp "$cache_entry" "$work/authenticated-record.json"
  trap 'mv "$work/authenticated-record.json" "$cache_entry"' EXIT
  node --input-type=module - "$cache_entry" <<'NODE'
import { readFileSync, writeFileSync } from "node:fs";
const file = process.argv[2];
const record = JSON.parse(readFileSync(file, "utf8"));
record.body += " ";
writeFileSync(file, JSON.stringify(record));
NODE
fi
openbox > "$work/openbox-$mode.log" 2>&1 &
"$engine" --path "$stage/IDE host" --audio-driver Dummy --script "$here/probe.gd" -- "$stage/bootstrap" 2>&1 | tee "$work/$mode.log"
sha256sum --check "$work/host.sha256"
