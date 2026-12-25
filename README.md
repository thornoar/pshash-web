# Hosting the pshash web interface

Publish the contents of `src/app/` (including `.nojekyll` and `blakejs/`) as a
static GitHub Pages site — either from a branch (`Settings → Pages → Deploy from
a branch`) or from GitHub Actions. GitHub Pages serves over HTTPS automatically
for `*.github.io`; if you use a custom domain, enable **Enforce HTTPS** in the
Pages settings.

## Security configuration

`index.html` is intentionally strict:

- **CSP** via `<meta http-equiv="Content-Security-Policy">`: `default-src 'none'`,
  `script-src 'self'`, `style-src 'self'`, `connect-src 'none'`,
  `form-action 'none'`, `base-uri 'none'`, `object-src 'none'`. There are no
  inline scripts, inline styles, or inline event handlers, so `'unsafe-inline'`
  is not needed. `connect-src 'none'` prevents the page from sending the secret
  key or password anywhere over the network.
- **Referrer policy**: `no-referrer`.
- **SRI hashes** (`integrity="sha384-..."`) on the stylesheet and every script: browsers refuse to execute any asset whose contents don't match the pinned hash.
- **`.nojekyll`**: disables Jekyll processing so the served bytes are exactly the committed files.

GitHub Pages does not allow custom HTTP response headers, so CSP and the referrer policy must be `<meta>` tags, and `Cache-Control: no-store` cannot be set by the site. Avoid entering secret keys on shared machines; use a private window if you want to minimize browser caching.

## Testing locally

Do **not** open `index.html` with a `file://` URL to test the hosted version.
Browsers treat `file://` resources as opaque/cross-origin and refuse to run
Subresource Integrity checks on them, so every `<link>`/`<script>` carrying an
`integrity` attribute is blocked regardless of whether its hash is correct
(Chromium logs: *"the resource requires the request to be CORS enabled to check
the integrity, and it is not"*). CSP `'self'` can also behave differently on
`file://`.

Instead, serve the directory over localhost HTTP:

```sh
cd src/app && python3 -m http.server 8000
```

Then open `http://localhost:8000/`. SRI and CSP work the same as on GitHub
Pages, and `localhost` is a secure context so `navigator.clipboard` works too.
A genuine offline `file://` copy needs the `integrity` attributes removed (or a
self-contained single-file build with hash-pinned inline CSS/JS), trading away
SRI's tamper detection.

## Updating the SRI hashes

Whenever you change `style.css`, `run.js`, `cipher.js`, `selection.js`, or
anything in `blakejs/`, recompute the corresponding `integrity` attribute in
`index.html`:

```sh
openssl dgst -sha384 -binary FILE | openssl base64 -A
```

Prefix the output with `sha384-`. To verify all hashes at once:

```sh
grep -oE '(src|href)="\./[^"]+" integrity="sha384-[^"]+"' index.html |
while read -r line; do
    f=$(echo "$line" | sed -E 's/.*"\.\/([^"]+)".*/\1/')
    want=$(echo "$line" | sed -E 's/.*integrity="(sha384-[^"]+)".*/\1/')
    got="sha384-$(openssl dgst -sha384 -binary "$f" | openssl base64 -A)"
    [ "$want" = "$got" ] && echo "OK   $f" || echo "FAIL $f"
done
```

## Trust model

HTTPS + CSP + SRI protect the page against tampering with individual assets and
against network exfiltration, but **the host of `index.html` is still the root
of trust**: anyone who can rewrite `index.html` itself can change the hashes and
the CSP. For maximum assurance, save a copy of the complete site locally (or a
single self-contained HTML file) and verify it once against a known checksum,
then open it from disk when you can't trust the network or the host (see
*Testing locally* above for the `file://` SRI caveat).
