# Project toolchain compatibility

Published Estragon SDKs become available automatically when the official
release has its ZIP, checksum and schema 1 `estragon-sdk.json` attached.
The IDE checks the canonical GitHub releases endpoint, including
prereleases. The descriptor is the publication readiness marker. A partial
upload can appear after the next refresh completes. [Publisher contract](https://github.com/papercraftgames/Estragon/blob/v0.1.0-beta.70/docs/SDK_RELEASE_DISCOVERY.md)

The installed IDE checks when the SDK index is missing or at least six hours
old. Opening **Toolchains** or the project's **Toolchain** section also
checks when due. **Refresh catalog** in Toolchains checks immediately,
subject to GitHub's retry window. Setup and active project sessions take
priority over background checks. **Work offline** uses verified local data.

## Version selection and exact locks

The normal picker shows up to ten distinct compatible SDK versions, sorted
by semantic version. **Stable preferred** shows stable pairs when available
and otherwise falls back to verified betas. **Include prereleases** considers
both channels when selecting the newest pair. The schema 1 publisher
contract currently publishes beta tags. The current project toolchain
appears separately when it falls outside the normal list. Selecting a
different version for an existing project requires **Change versions**.

An older lock opens from its authenticated exact receipt. If that receipt
is missing, an online open checks the canonical exact release tag and
verifies it against the locked SDK digest and the trusted engine. Historic
SDKs through beta.69 retain their legacy pins. The ten-version limit applies
to the picker and recent index. Exact historical receipts and SDK archives
remain available for locked projects.

## Trust and storage

The IDE verifies all three canonical names, uploaded states, sizes and
SHA-256 digests against the release API. It verifies the descriptor bytes
and resolves the exact Git tag, including annotated tags, to compare its
commit with the descriptor. The descriptor's engine strings are intersected
with exact IDE-reviewed binary pins. Each declared interface must use a
revision the client understands. Build and language workers, Live View and
Preview continue to negotiate their actual capabilities in the project
context. Changing the IDE host SDK or introducing a protocol revision the
client cannot support requires a separate IDE change.

The ZIP and checksum are verified on acquisition. For descriptor-bearing
releases, the sidecar must have the canonical bytes as well as the published
digest. The archive, member inventory, addon metadata and MIT notice pass
the existing staged installation checks. Downloads use canonical GitHub
release assets and their supported HTTPS download hosts. Engine and
template downloads use the reviewed IDE catalog.

The release scan reads at most eight pages of 25 releases and verifies at
most twenty candidate descriptors to find the newest ten eligible publisher
versions. A refresh starts requests within a 120-second window, each
request has a 20-second timeout. API responses are limited to 2 MiB and
descriptor bodies to 16 KiB. The local recent index contains up to ten tags.
Per-tag receipts retain immutable verified identities independently of the
index. Both are authenticated by the profile-local catalog key. The shared
ZIP cache remains keyed by archive digest and is verified on reuse.
Failed or partial refreshes keep previously
verified data. Raw release listings and legacy unauthenticated listing caches
provide no installation authority.

## Legacy catalog and engine pins

IDE catalog revision 10 is the legacy SDK fallback through beta.69.
The IDE loads its bundled seed and can update the reviewed engine, template
and legacy catalog from `catalog/toolchains.json` on its canonical `main`.
The response path, encoding, size, Git blob digest, schema and immutable
previous identities are verified. A successful HTTPS response can be cached
and authenticated with the profile key. Older or conflicting revisions
leave the last verified data in use. Future SDK versions arrive through the
publisher descriptor and do not need catalog rows here.

The legacy schema records `sdks`, `engines`, exact `pairs` and optional
`exports`. The latter pins the exact official template archive and per-target
binaries. The export cache is separate from IDE release packaging. Historic
revision behavior and the retired maintainer registration command are
recorded with the [beta.69 evidence](../docs/evidence/ide-sdk-catalog-122/README.md).

[Beta.70 native replay and canonical verification](../docs/evidence/ide-sdk-discovery-124/README.md)
