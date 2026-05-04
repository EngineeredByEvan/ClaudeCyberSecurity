import type { Module } from "@/lib/types";

const PATH_ID = "tier1-foundations";
const MODULE_ID = "mod-1-5-crypto";

export const module1_5: Module = {
  id: MODULE_ID,
  pathId: PATH_ID,
  title: "1.5 — Cryptography Basics",
  summary:
    "Hashing, symmetric/asymmetric encryption, TLS, and PKI — enough to read certificate alerts and identify hashes.",
  lessons: [
    {
      id: "l-1-5-1",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Hashing: What It Is and Isn't",
      description: "One-way functions, collisions, and what 'broken' really means.",
      estMinutes: 10,
      difficulty: "intro",
      body: `# Hashing

A cryptographic hash maps arbitrary input to a fixed-length output, ideally:

1. **Deterministic** — same input → same hash.
2. **Pre-image resistant** — given a hash, hard to find any input that produces it.
3. **Second pre-image resistant** — given input A, hard to find different B with same hash.
4. **Collision resistant** — hard to find any pair A, B with same hash.

| Algorithm | Output bits | Status |
|-----------|------------:|--------|
| MD5       | 128 | broken (collisions trivial) |
| SHA-1     | 160 | broken (SHAttered) |
| SHA-256   | 256 | strong, default modern choice |
| SHA-3 / Keccak | 224–512 | strong |
| BLAKE2/3  | varies | strong, fast |

## What hashes are NOT

- **Not encryption.** You can't reverse them.
- **Not strong on their own for passwords.** Passwords need *slow* hashes (bcrypt, scrypt, Argon2) with salts.

## Identifying hashes by length

- 32 hex chars → MD5
- 40 hex chars → SHA-1
- 64 hex chars → SHA-256
- 128 hex chars → SHA-512

A useful tool: **hashid** or [hash-identifier](https://gitlab.com/kalilinux/packages/hash-identifier).

## Practical use cases

- **Integrity** — verify a download with \`sha256sum\`.
- **Password storage** (with salts and slow KDFs).
- **Indicators of compromise** — IOCs include file hashes; you check VirusTotal with them.

## Exercise

Use the simulator to compute the SHA-256 of a sample file, then identify a hash by its length.`,
      exercise: {
        kind: "terminal",
        cwd: "/home/operator",
        host: "cyberpath",
        user: "operator",
        fs: {
          "/home/operator": { type: "dir", mode: 0o755, owner: "operator" },
          "/home/operator/sample.txt": {
            type: "file",
            mode: 0o644,
            owner: "operator",
            content: "Cyber operations training.\n",
          },
        },
        goals: [
          "Compute the SHA-256 of /home/operator/sample.txt",
          "Compute the MD5 of /home/operator/sample.txt",
        ],
        validators: [
          { kind: "ranCommand", pattern: "sha256sum.*sample\\.txt", flags: "m" },
          { kind: "ranCommand", pattern: "md5sum.*sample\\.txt", flags: "m" },
        ],
        hints: [
          "Try sha256sum sample.txt",
          "Then md5sum sample.txt",
          "Note that the MD5 is shorter — 32 hex chars vs 64 for SHA-256.",
        ],
        solution: ["sha256sum sample.txt", "md5sum sample.txt"],
      },
      resources: {
        articles: [
          {
            title: "Cryptographic Right Answers",
            url: "https://latacora.micro.blog/2018/04/03/cryptographic-right-answers.html",
            free: true,
          },
        ],
        tools: [
          { name: "CyberChef", url: "https://gchq.github.io/CyberChef/" },
          { name: "hashid", url: "https://github.com/psypanda/hashID" },
        ],
      },
    },
    {
      id: "l-1-5-2",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "Symmetric vs Asymmetric Encryption",
      description: "AES, RSA, ECC — what they're for and how they cooperate in TLS.",
      estMinutes: 10,
      difficulty: "intro",
      body: `# Symmetric vs Asymmetric Encryption

## Symmetric

Same key encrypts and decrypts. Fast.

- **AES** — 128/192/256-bit keys. Modes: GCM (preferred — authenticated), CBC (needs separate MAC).
- **ChaCha20-Poly1305** — modern stream cipher with auth.

Use case: bulk encryption of data once both parties share a key.

## Asymmetric

Two keys: a *public* key (share freely) and a *private* key (guard fiercely).
- Encrypt with the public key, decrypt with the private key.
- Sign with the private key, verify with the public key.

- **RSA** — 2048+ bit keys. Slow. Used historically for TLS handshakes and signatures.
- **ECDSA / EdDSA** — elliptic-curve signatures. Smaller keys, fast.
- **ECDH** — elliptic-curve Diffie-Hellman; key exchange.

## How they work together (TLS)

1. Client and server use **asymmetric** crypto to authenticate the server (and optionally the client) and to **agree on a shared symmetric key**.
2. The bulk of the traffic is encrypted with the **symmetric** key (AES-GCM).

The asymmetric step is expensive but only happens once per session. The symmetric step is cheap.

## Common pitfalls

- ECB mode "encrypts each block independently" — pattern leakage. Don't use.
- Padding oracles in CBC — switch to AEAD modes (GCM).
- Reusing a nonce in GCM is catastrophic.

You don't need to implement these. You need to recognize them when reading code or alerts.`,
      exercise: {
        kind: "code",
        language: "javascript",
        starter: `// Implement a Caesar cipher.
// caesar("abc", 1) => "bcd"
// caesar("xyz", 2) => "zab"
// caesar("Hello", 3) => "Khoor"
// Preserve case for letters; pass non-letters through unchanged.
function caesar(text, shift) {
  // your code
}
`,
        testDescription:
          "Implement caesar(text, shift) preserving case; non-letters unchanged. (Caesar isn't real crypto — this is just to feel the math.)",
        runner: "caesarShift",
      },
    },
    {
      id: "l-1-5-3",
      moduleId: MODULE_ID,
      pathId: PATH_ID,
      title: "TLS, PKI, and Reading Cert Alerts",
      description: "Certificate chains, common alert codes, and what 'invalid certificate' actually means.",
      estMinutes: 11,
      difficulty: "easy",
      body: `# TLS, PKI, and Reading Cert Alerts

## The chain

Every TLS server presents a certificate signed by an intermediate CA, which is itself signed by a root CA your OS trusts. Validation walks: leaf → intermediate(s) → root.

## What's actually checked

- **Trust** — root in the trust store.
- **Validity dates** — \`notBefore\` ≤ now ≤ \`notAfter\`.
- **Revocation** — CRL or OCSP says it's still valid.
- **Hostname match** — SAN (Subject Alternative Name) contains the hostname.
- **Key usage** — extensions allow this purpose.

## Common errors and what they mean

| Error | Meaning |
|-------|---------|
| \`UNABLE_TO_GET_ISSUER_CERT\` | Intermediate missing on server |
| \`SELF_SIGNED_CERT_IN_CHAIN\` | Trust anchor isn't trusted (man-in-the-middle proxy?) |
| \`CERT_HAS_EXPIRED\` | Past \`notAfter\` |
| \`HOSTNAME_MISMATCH\` | SAN doesn't list the host |

## Defender questions

- "Self-signed cert seen in TLS handshake from a workstation" — is that a corp MITM proxy doing inspection, or a malicious one? You answer with policy + the CA fingerprint.
- "Newly issued cert with very short validity" — common Let's Encrypt pattern; legitimate.

## TLS handshake at a glance (TLS 1.3)

\`\`\`
Client                         Server
  | ClientHello (ciphers, key share) ──>
  |                          <── ServerHello (chosen cipher, key share)
  |                          <── EncryptedExtensions, Certificate, Finished
  | Finished ──>
  | ── application data, AEAD-encrypted ──
\`\`\`

Notice: the server's certificate is encrypted starting in TLS 1.3 (vs TLS 1.2 where it was visible). That changes what passive sniffing reveals.`,
      exercise: {
        kind: "quiz",
        questions: [
          {
            prompt: "Which TLS feature ensures past sessions remain secure if the server's long-term key is later compromised?",
            options: ["Cipher suite negotiation", "Forward secrecy (ephemeral DH/ECDH)", "AES-GCM nonce", "OCSP stapling"],
            answer: 1,
          },
          {
            prompt: "A certificate's hostname is checked against:",
            options: ["The CN only", "The SAN field (CN is a fallback only)", "The issuer field", "The serial number"],
            answer: 1,
          },
          {
            prompt: "An employee laptop suddenly trusts a new internal CA. The most likely benign cause is:",
            options: [
              "The user installed a game",
              "A corporate TLS-inspection appliance was added/updated",
              "Windows Update auto-rotated keys",
              "DNS over HTTPS broke",
            ],
            answer: 1,
          },
        ],
      },
      resources: {
        articles: [
          {
            title: "How HTTPS works (illustrated)",
            url: "https://howhttps.works/",
            free: true,
          },
        ],
      },
    },
  ],
};
