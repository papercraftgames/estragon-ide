# Project toolchain compatibility catalog

The IDE embeds `toolchains.json` as an offline seed and checks for newer
revisions through the GitHub Contents API for this path on `main`. The
production client uses the canonical repository over HTTPS with normal
certificate validation and redirects disabled for compatibility responses.
It validates the path, encoding, size, Git blob ID and schema before accepting
any entry. The existing repository review and owner merge publish the data.
The IDE host's SDK and engine remain governed by the separate distribution pins.

For each proposed addition, record the official release tag, resolved source
commit, exact archive name, official checksum and executable SHA-256. Run the
released SDK's worker and language service with the exact editor on Linux and
record the results. A Live View capability requires proof of the supported
protocol. Archive evidence for other hosts records the verified platform
artifacts and leaves runtime validation to the owner. Use an incremented
revision and include the evidence in the review. The SDK and engine URLs are
derived from official release repositories.

Schema 1 has three arrays. `sdks` identifies Estragon ZIPs, `engines` identifies
platform editor artifacts, and `pairs` declares exact host combinations and
worker, language, and Live View protocol versions. A host checks that it
understands every declared protocol. Existing published pin and pair identities
are immutable so projects can keep resolving their locks. A malformed or
downgraded catalog leaves the last good revision in use. Removing a capability
or revoking a reviewed artifact requires an explicit protocol change and owner
review.

Successful HTTPS responses are cached by revision and authenticated locally
with an HMAC key in the IDE's private user-data directory. The HMAC detects
edited cache files and is bound to the local installation. Remote authenticity
comes from the canonical HTTPS source and repository ownership. The newest valid
cache record or embedded seed provides offline compatibility. An HTTP, schema,
rollback or integrity failure keeps the last good data. Downloaded artifacts
must also match their independently reviewed digests before installation.
