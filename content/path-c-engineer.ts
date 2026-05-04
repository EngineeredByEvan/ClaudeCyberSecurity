import type { Path } from "@/lib/types";

const PATH_ID = "path-c-engineer";

export const pathEngineer: Path = {
  id: PATH_ID,
  tier: 3,
  title: "Path C — Security Engineer",
  shortTitle: "Security Engineer",
  summary:
    "Architecture, IAM, cloud security, container/k8s, DevSecOps, and security automation.",
  accent: "blue",
  prereqs: ["tier1-foundations", "tier2-security"],
  modules: [
    {
      id: "mod-c-1-arch",
      pathId: PATH_ID,
      title: "C.1 — Security Architecture",
      summary: "Threat modeling, secure-by-design, and writing useful diagrams.",
      lessons: [
        {
          id: "l-c-1-1",
          moduleId: "mod-c-1-arch",
          pathId: PATH_ID,
          title: "Threat Modeling with STRIDE",
          description: "A 30-minute exercise that catches more than most pen tests.",
          estMinutes: 12,
          difficulty: "easy",
          body: `# Threat Modeling with STRIDE

## STRIDE

| Letter | Threat |
|--------|--------|
| S | Spoofing |
| T | Tampering |
| R | Repudiation |
| I | Information disclosure |
| D | Denial of service |
| E | Elevation of privilege |

## Method

1. Diagram the system — components, data stores, trust boundaries.
2. For each component, ask each STRIDE question.
3. List threats; prioritize by impact.
4. Mitigate.

## Example

Component: a login API.
- **S** — phishing, credential stuffing → MFA, anomaly detection.
- **T** — modified requests → TLS, signed tokens.
- **R** — user denies an action → audit logs, signed events.
- **I** — error messages leaking which usernames exist → uniform errors.
- **D** — login flood → rate limit per IP and per account.
- **E** — IDOR after auth → server-side authorization on every endpoint.

Most of the time you don't get exotic threats. You get the same dozen STRIDE answers in different costumes. That's the point.`,
        },
      ],
    },
    {
      id: "mod-c-2-iam",
      pathId: PATH_ID,
      title: "C.2 — IAM and Zero Trust",
      summary: "Modern identity — OAuth, OIDC, SAML, conditional access.",
      lessons: [
        {
          id: "l-c-2-1",
          moduleId: "mod-c-2-iam",
          pathId: PATH_ID,
          title: "OAuth, OIDC, and SAML in 12 Minutes",
          description: "What each protocol actually does.",
          estMinutes: 12,
          difficulty: "medium",
          body: `# OAuth, OIDC, SAML

## OAuth 2.0 — *authorization*

Lets a user grant an app limited access to a resource on another service. Issues access tokens (and optionally refresh tokens).

> "OAuth 2.0 is for *delegation* — Spotify wants to post on my Twitter timeline."

## OIDC — *authentication on top of OAuth*

Adds an ID token (a JWT) telling the relying party *who* the user is.

> "OIDC is OAuth + 'who is logged in.'"

## SAML 2.0 — older XML-based federation

Used for enterprise SSO. Identity Provider (IdP) issues a SAML assertion to a Service Provider (SP). XML signatures validate it.

## Common attacks

- **Token theft** — XSS exfiltrates a session token; refresh tokens stolen from poorly-secured storage.
- **Open redirect → token leak** in OAuth flows missing strict redirect URI checks.
- **SAML signature wrapping** — manipulate XML so the signed assertion no longer matches the parsed one.
- **Misconfigured \`prompt=none\` flows** in SPAs.

## Conditional Access (Microsoft term)

Policies like *"only allow corp-managed devices to access HR"*, *"require MFA from outside the corp network"*. The implementation of "verify explicitly" from Zero Trust.`,
        },
      ],
    },
    {
      id: "mod-c-3-cloud",
      pathId: PATH_ID,
      title: "C.3 — Cloud Security Fundamentals",
      summary: "AWS focus, Azure secondary. IAM, networking, logging.",
      lessons: [
        {
          id: "l-c-3-1",
          moduleId: "mod-c-3-cloud",
          pathId: PATH_ID,
          title: "AWS Security Essentials",
          description: "The seven things to get right in any AWS account.",
          estMinutes: 13,
          difficulty: "medium",
          body: `# AWS Security Essentials

## The seven

1. **Root account** — no day-to-day use, hardware MFA, alarms on usage.
2. **IAM users → roles** — federate via SSO; never share access keys.
3. **MFA everywhere** — mandatory for the console.
4. **Logging** — CloudTrail (all regions, log file validation), VPC flow logs, S3 access logs.
5. **Networking** — Security Groups stateful; NACLs stateless; default-deny.
6. **Secrets** — Secrets Manager / Parameter Store, never in code.
7. **GuardDuty + Security Hub** — detection signal in every account.

## Common misconfigurations

- S3 bucket with \`public-read\`.
- IAM user with \`AdministratorAccess\` and a static access key in a script.
- Security Group with \`0.0.0.0/0\` on port 22.
- Lambda with overly broad role.

## CSPM tools

- **Prowler** — open source.
- **ScoutSuite**.
- **AWS Trusted Advisor** (with paid support).
- Commercial: Wiz, Orca, Lacework.`,
          resources: {
            articles: [
              { title: "AWS Well-Architected Security pillar", url: "https://aws.amazon.com/architecture/security-identity-compliance/", free: true },
              { title: "Prowler", url: "https://github.com/prowler-cloud/prowler", free: true },
            ],
          },
        },
      ],
    },
    {
      id: "mod-c-4-containers",
      pathId: PATH_ID,
      title: "C.4 — Container and Kubernetes Security",
      summary: "Image hygiene, runtime, and the things k8s makes easier and harder.",
      lessons: [
        {
          id: "l-c-4-1",
          moduleId: "mod-c-4-containers",
          pathId: PATH_ID,
          title: "Container Hygiene",
          description: "What 'shift left' actually buys you.",
          estMinutes: 10,
          difficulty: "medium",
          body: `# Container Hygiene

## Image basics

- **Use minimal base images** — \`distroless\`, \`alpine\` (with caveats), or \`scratch\`.
- **Pin versions** — \`FROM python:3.12.4-slim\`, not \`:latest\`.
- **Multi-stage builds** — keep build deps out of runtime image.
- **Run as non-root** — \`USER 1000\`.
- **No secrets in image layers** — use runtime injection.

## Image scanning

- \`trivy image my-image:tag\` — fast, comprehensive.
- Grype (Anchore) — alternative.
- Build-time CI step + admission control at deploy.

## Kubernetes specifics

- **Pod Security Admission** — enforce baseline / restricted profiles.
- **RBAC** — least privilege on roles and service accounts.
- **Network policies** — default deny ingress/egress, then explicit allows.
- **Admission controllers** — OPA/Gatekeeper or Kyverno for policy.
- **Service mesh** — Istio/Linkerd for mTLS between pods.

## Where attackers go

- Service account tokens mounted into pods (\`/var/run/secrets/kubernetes.io/...\`).
- The metadata service from a compromised pod (cloud creds).
- Privileged containers — full host compromise.`,
        },
      ],
    },
    {
      id: "mod-c-5-devsecops",
      pathId: PATH_ID,
      title: "C.5 — DevSecOps and CI/CD Security",
      summary: "Secure pipelines, secret management, signed builds.",
      lessons: [
        {
          id: "l-c-5-1",
          moduleId: "mod-c-5-devsecops",
          pathId: PATH_ID,
          title: "Pipeline Hardening",
          description: "Where pipelines fail and what to add.",
          estMinutes: 10,
          difficulty: "medium",
          body: `# Pipeline Hardening

## Threat model

- A compromised pipeline = compromise of every artifact it produces.
- A compromised secret = lateral move into prod.
- An untrusted dependency in CI = supply chain.

## Controls to add (in order)

1. **No long-lived secrets in CI**. Use OIDC federation to cloud providers.
2. **Pin actions/runners** by SHA, not tags.
3. **Runner isolation** — ephemeral runners, no shared state.
4. **Branch protection + required reviews** on prod-deploying branches.
5. **Signed artifacts** — Sigstore/cosign.
6. **SBOM** — \`syft\` generates; ship with releases.
7. **SAST and SCA** in pipeline (Semgrep, Snyk, Trivy).
8. **DAST** post-deploy in staging (ZAP).

The \`Reproducible Builds\` and \`SLSA\` frameworks formalize this.`,
          resources: {
            articles: [
              { title: "SLSA framework", url: "https://slsa.dev", free: true },
              { title: "Sigstore docs", url: "https://www.sigstore.dev/", free: true },
            ],
          },
        },
      ],
    },
    {
      id: "mod-c-6-automation",
      pathId: PATH_ID,
      title: "C.6 — Security Automation",
      summary: "Python scripting for analysts and engineers.",
      lessons: [
        {
          id: "l-c-6-1",
          moduleId: "mod-c-6-automation",
          pathId: PATH_ID,
          title: "Scripting You'll Actually Use",
          description: "The 80/20 of Python for SecOps.",
          estMinutes: 9,
          difficulty: "easy",
          body: `# Scripting You'll Actually Use

## Daily libraries

- \`requests\` — talk to APIs (Splunk, VirusTotal, MISP).
- \`pandas\` — wrangle CSVs/log dumps.
- \`scapy\` — craft and parse packets.
- \`paramiko\` — SSH from Python.
- \`boto3\` — AWS SDK.
- \`splunklib\` — Splunk REST.

## Patterns

- **Pull IOCs from a feed → write to Splunk lookup**.
- **Daily cron: enumerate all running services across hosts via API**.
- **CTI enrichment: hash → VT → enrich event → push to alert**.

## Mindset

Not every script needs to be production-grade. A 30-line script that runs once a quarter saves hours. Don't gold-plate it.`,
        },
      ],
    },
  ],
};
