# Project toolchain compatibility catalog

The IDE embeds `toolchains.json` as an offline seed and checks for newer
revisions through the GitHub Contents API for this path on `main`. The
production client uses the canonical repository over HTTPS with normal
certificate validation and redirects disabled for compatibility responses.
It validates the path, encoding, size, Git blob ID and schema before accepting
any entry. The existing repository review and owner merge publish the data.
The IDE host's SDK and engine remain governed by the separate distribution pins.

## Register a compatible project SDK

1. Start from current IDE main with the review slot clear. Wait until the
   owner-published upstream release has both the official ZIP and its
   SHA-256 sidecar in the uploaded state.
2. Use Node 24, Corepack Yarn, GitHub CLI and Info-ZIP `unzip` from the IDE
   repository. Supply an existing
   SDK whose reviewed engine and protocol contracts the new release is
   expected to preserve. Use a new output directory.

   ```sh
   corepack yarn@1.22.22 node --experimental-strip-types \
     tools/prepare-project-sdk.ts NEW_TAG REFERENCE_TAG /absolute/new-candidate
   ```

   An optional fourth argument points to previously downloaded official
   assets. The command verifies those bytes against the same release
   metadata and sidecar. It resolves the tag to its source commit, compares
   the ZIP inventory and bytes against that commit, and stages the
   candidate catalog, release receipt and per-member SHA-256 inventory.
   The catalog is a proposal until the checks below pass.
3. With a verified published IDE and the exact reviewed Linux editor, test
   the candidate in a disposable profile. Verify the installed inventory,
   worker Build and source map, native language completion, semantic
   diagnostics, source queries and guarded application rename, retained
   Live View, and Preview source provenance for the capabilities the new
   rows declare. Exercise the new SDK feature, an unchanged older lock,
   an explicit version change, and offline reopen. Check that the new
   pair is eligible for the intended recommendation policy. Use the
   [beta.69 replay and evidence](../docs/evidence/ide-sdk-catalog-122/README.md)
   as a worked example. Record host platforms as archive-only wherever
   native verification was unrun. A changed or unrecognized protocol
   requires a separate compatibility review.
4. Copy the verified candidate into `catalog/toolchains.json` and review
   the diff. Submit one review-ready PR containing the append-only catalog
   change and the release and native evidence. The owner merge makes the
   data available to installed clients. On that client, use **Toolchains →
   Refresh catalog** online to check the canonical revision. New projects
   follow the newest eligible reviewed pair. Existing projects can
   explicitly activate a different pair through **Project → Project
   toolchain → Change versions**.

The maintainer command uses public upstream release and source reads.
Existing IDE repository permissions cover the single review PR. Any
future automation that opens a PR would need separately approved,
IDE-repository-scoped branch and PR write access, serialized review-slot
checks, and a trigger that waits for both uploaded SDK assets. The owner
retains merge and release authority.

Host SDK adoption is a separate task when the IDE itself needs SDK changes
or an altered host-facing contract. That task reviews the host pins,
application compatibility and release separately. Routine project SDK
registration uses the currently published IDE, its bundled seed and its
existing worker contracts.

## Catalog contract

For each proposed addition, record the official release tag, resolved source
commit, exact archive name, official checksum and executable SHA-256. Run the
released SDK's worker and language service with the exact editor on Linux and
record the results. A Live View capability requires proof of the supported
protocol. Archive evidence for other hosts records the verified platform
artifacts and leaves runtime validation to the owner. Use an incremented
revision and include the evidence in the review. The SDK and engine URLs are
derived from official release repositories.

Schema 1 has three required arrays. `sdks` identifies Estragon ZIPs, `engines` identifies
platform editor artifacts, and `pairs` declares exact host combinations and
worker, language, and Live View protocol versions. A host checks that it
understands every declared protocol. Existing published pin and pair identities
are immutable so projects can keep resolving their locks. A malformed or
downgraded catalog leaves the last good revision in use. Removing a capability
or revoking a reviewed artifact requires an explicit protocol change and owner
review.

Revision 3 adds the optional `exports` array. Each row references a reviewed
Linux x86-64 engine by its full reported engine version and names the Linux
x86-64 target. The official Godot release tag from that engine row determines
the TPZ URL, filename, and internal `templates/version.txt` value. Record
`archive_sha` and `archive_bytes` for the uploaded TPZ and `sha256` and
`bytes` under each `debug` and `release` profile for the extracted Linux
binaries. The IDE validates paths and member sizes before native extraction.
A pair without an export row has no reviewed template capability. Older
catalogs without this optional array can still resolve their SDK and editor
locks. New template rows can be added through normal catalog review. Once
published, a template row is immutable under the same rules as other pins.

The project export cache separates the exact editor digest and template archive
digest under `estragon-ide/export-templates`. Acquisition publishes the
verified profiles together and revalidates the requested binary before use.
The portable IDE release workflow keeps its own exact-tag inputs and cache.

Successful HTTPS responses are cached by revision and authenticated locally
with an HMAC key in the IDE's private user-data directory. The HMAC detects
edited cache files. Remote authenticity comes from the canonical HTTPS source
and repository ownership. Each profile writes its own catalog records. Existing
authenticated records in the old shared cache can still seed that profile.
The newest compatible record or embedded seed provides offline compatibility.
An HTTP, schema, rollback or integrity failure keeps the last good data.

Online startup queues a check when the cached response is absent or six hours
old. Exact setup and an active project run take priority. One pending check
resumes on idle. An automatic check fetches the reviewed contents. A manual
refresh can also update the upstream release inventory. Temporary failures
allow one delayed retry. GitHub rate-limit headers delay a subsequent check.
Explicit cancel pauses automatic work, and offline mode cancels pending checks.
The new-project form identifies use of a local catalog when a live check is
pending, stale, unavailable or cancelled.

A structurally valid lock with an unknown identity needs a reviewed catalog
that includes the exact pair. Refresh online or restore that profile's
authenticated catalog, then reopen the project. A digest that conflicts with
an existing reviewed identity remains invalid. Downloaded SDKs and executable
files must match the reviewed digests before they are published to the shared
cache. Concurrent acquisition uses private per-operation stages and can reuse
a verified winner for the same identity.

Revision 4 records beta.63 and the optional `source_queries` protocol.
Older rows default to zero. The isolated worker still negotiates the
installed SDK's version and coordinate contract.
[Beta.63 evidence](../docs/evidence/ide-batch-02/beta63/README.md)

Revision 5 records the released beta.64 archive and optional `application_rename`
and `source_provenance` protocol capabilities. Negotiation happens in the
exact project worker and owned debug Preview target. Existing locks keep
their recorded SDK and engine.

Revision 6 adds beta.65 with the same protocols as beta.64. The default
new-project selection follows the newest eligible reviewed pair. The GGX
completion fix is available when the project's worker uses beta.65.
[Release verification and native replay](../docs/evidence/ide-perf-103/README.md)

Revision 7 adds beta.66 with the same protocol capabilities. New projects
use the reviewed recommendation. Existing locks can adopt beta.66 through
the validated Change versions flow. The locked beta.66 worker provides
inferred receiver completion and the GGX native material correction.

Revision 8 adds the released beta.67 archive with the existing worker
protocols. The reviewed recommendation includes observable component IDs
for new projects. Existing project locks select their exact pair until an
explicit, validated change.

Revision 9 adds the released beta.68 archive and the optional
`semantic_diagnostics` capability. The target worker verifies API version 1
and its coordinate contract before using it. Earlier rows retain syntax
analysis and their existing exact pins.

Revision 10 adds beta.69 with the already understood protocols and the
existing Godot 4.7 editor and template pins. The published beta.12 IDE
continues to use its independent beta.68 host SDK. [Release and native proof](../docs/evidence/ide-sdk-catalog-122/README.md)
