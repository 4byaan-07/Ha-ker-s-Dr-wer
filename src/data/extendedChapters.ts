import { Chapter } from '../types/library';

export const EXTENDED_BOOK_CHAPTERS: Record<string, Chapter[]> = {
  // === Complete Chapters for "Read here" Books #4 - #12 ===
  'nist-ssdf': [
    {
      id: 'ssdf-1',
      number: 1,
      title: 'Prepare the Organization (PO)',
      summary: 'Align people, toolchain governance, and security requirements before writing code.',
      diagram: 'Security Roles → Toolchain Controls → Acceptance Criteria → Evidence Store',
      paragraphs: [
        'The Prepare the Organization (PO) practice group ensures engineering teams have explicit security requirements, trained reviewers, and hardened build environments before development begins. Every repository and service inherits baseline expectations for authentication, logging, and dependency hygiene.',
        'Organizations define security roles across architects, developers, and release engineers, documenting clear go/no-go criteria in CI/CD gates. Automated policy checks catch missing code owners, unpinned third-party actions, and unapproved artifact registries early.',
        'Maintaining a centralized inventory of supported toolchains and security champions keeps practices repeatable across teams rather than relying on ad-hoc heroics prior to launch.',
      ],
      keyTakeaways: [
        'Define measurable security requirements and release gates up front.',
        'Harden developer workstations, source repositories, and CI/CD runners.',
        'Assign explicit security ownership for every service and dependency.',
      ],
    },
    {
      id: 'ssdf-2',
      number: 2,
      title: 'Protect the Software (PS)',
      summary: 'Safeguard source code, signing keys, and release artifacts against tampering.',
      diagram: 'Signed Commits → Branch Protection → Isolated Build → Provenance Attestation',
      paragraphs: [
        'Software supply-chain attacks often target build infrastructure rather than application endpoints. Protecting source code requires phishing-resistant MFA on version control, mandatory peer review on protected branches, and signed commits.',
        'Build pipelines should execute inside ephemeral, isolated containers with short-lived OIDC credentials rather than long-lived static secrets. Signing release artifacts and generating SLSA provenance attestations lets downstream consumers verify origin and integrity.',
        'Restricting who can modify deployment workflows and auditing all secret access prevents silent backdoor injection between commit and production.',
      ],
      keyTakeaways: [
        'Require branch protection, code review, and phishing-resistant MFA.',
        'Use ephemeral build environments with short-lived OIDC tokens.',
        'Sign releases and publish verifiable provenance metadata.',
      ],
    },
    {
      id: 'ssdf-3',
      number: 3,
      title: 'Produce Well-Secured Software (PW)',
      summary: 'Embed threat modeling, secure defaults, and automated testing into every sprint.',
      diagram: 'Threat Model → Secure Defaults → SAST / SCA / DAST → Peer Review',
      paragraphs: [
        'Producing well-secured software starts at design time with lightweight threat modeling. Teams identify trust boundaries, untrusted inputs, and abuse cases before writing handlers, eliminating entire vulnerability classes early.',
        'Developers rely on memory-safe languages, parameterized database queries, strict schema validation, and vetted cryptographic libraries rather than custom primitives. Automated SAST, dependency SCA, and dynamic API testing run on every pull request.',
        'Configuring secure-by-default settings—such as HttpOnly cookies, strict CORS allowlists, and least-privilege IAM policies—prevents misconfigurations from reaching production.',
      ],
      keyTakeaways: [
        'Conduct threat modeling during design reviews for new features.',
        'Automate SAST, dependency scanning, and integration security tests in CI.',
        'Ship secure-by-default configurations that fail closed.',
      ],
    },
    {
      id: 'ssdf-4',
      number: 4,
      title: 'Respond to Vulnerabilities (RV)',
      summary: 'Triage disclosures, patch dependencies, and convert root causes into systemic guardrails.',
      diagram: 'Intake / Advisory → Severity Triage → Patch & Release → Regression Rule',
      paragraphs: [
        'Every active codebase accumulates newly discovered vulnerabilities in first-party logic or transitive dependencies. A responsive vulnerability program maintains a clear security.txt / disclosure channel and monitors SBOM inventories against CVE advisories.',
        'Triage evaluates real exploitability and reachability rather than blindly chasing raw CVSS numbers. When a flaw is confirmed, engineering teams issue coordinated patches and verify that no sibling endpoints share the same pattern.',
        'Root-cause retrospectives translate each resolved bug into an automated lint rule, unit test, or framework safeguard so the flaw cannot recur.',
      ],
      keyTakeaways: [
        'Maintain accurate SBOMs for rapid impact assessment during new CVEs.',
        'Prioritize fixes by reachability and business risk, not raw score alone.',
        'Turn every vulnerability into a permanent regression check.',
      ],
    },
  ],

  'nist-intro-infosec': [
    {
      id: 'intro-1',
      number: 1,
      title: 'Foundations & the CIA Triad',
      summary: 'Confidentiality, integrity, and availability as the pillars of trustworthy systems.',
      diagram: 'Confidentiality + Integrity + Availability → Mission Assurance',
      paragraphs: [
        'NIST SP 800-12 Rev. 1 introduces information security as the discipline of protecting information and information systems from unauthorized access, use, disclosure, disruption, modification, or destruction.',
        'Confidentiality ensures sensitive data is disclosed only to authorized subjects. Integrity guarantees that information and system binaries remain accurate and untampered. Availability ensures authorized users can rely on systems when needed.',
        'Modern engineering also pairs the CIA triad with non-repudiation and accountability so every sensitive state change can be traced to a verified principal.',
      ],
      keyTakeaways: [
        'Balance confidentiality, integrity, and availability to match mission risk.',
        'Accountability and auditability anchor incident investigation.',
      ],
    },
    {
      id: 'intro-2',
      number: 2,
      title: 'Threats, Vulnerabilities & Risk Management',
      summary: 'Evaluating likelihood and impact across adversaries, accidents, and system flaws.',
      diagram: 'Threat Source × Vulnerability × Impact → Risk Decision',
      paragraphs: [
        'Security is risk management rather than the pursuit of impossible zero-risk perfection. A threat is any circumstance or actor capable of adversely impacting operations; a vulnerability is a weakness in design, implementation, or configuration that a threat can exploit.',
        'Risk framing combines threat likelihood with business impact to decide whether to mitigate, transfer, avoid, or formally accept a residual risk.',
        'Periodic reassessment is essential because new cloud integrations, software dependencies, and attacker tooling continually shift exposure.',
      ],
      keyTakeaways: [
        'Prioritize controls where likely threats intersect high-impact assets.',
        'Re-evaluate risk whenever architecture or threat landscapes change.',
      ],
    },
    {
      id: 'intro-3',
      number: 3,
      title: 'Governance, Policy & Roles',
      summary: 'Translating executive risk appetite into enforceable standards and clear ownership.',
      paragraphs: [
        'Technical tools fail without governance. Security policies establish mandatory organizational intent, while standards, baselines, and procedures translate intent into concrete engineering rules.',
        'Clear separation of duties ensures no single individual can unilaterally approve and execute high-risk financial or production changes without oversight.',
        'Security awareness equips every employee—from engineers to finance staff—to recognize phishing, pretexting, and unsafe data handling.',
      ],
      keyTakeaways: [
        'Separate high-level policy from platform-specific baselines and runbooks.',
        'Enforce separation of duties on sensitive administrative workflows.',
      ],
    },
    {
      id: 'intro-4',
      number: 4,
      title: 'Technical & Operational Controls',
      summary: 'Preventive, detective, and corrective safeguards across identity, network, and host layers.',
      paragraphs: [
        'NIST organizes safeguards into access control, identification and authentication, cryptography, configuration management, physical protection, and media sanitization.',
        'Preventive controls like least-privilege IAM and input validation block unauthorized actions; detective controls like centralized SIEM logging and file-integrity monitoring surface anomalies; corrective controls restore operations via tested backups.',
        'Defense in depth ensures that bypassing a single layer does not hand over full system control.',
      ],
      keyTakeaways: [
        'Combine preventive, detective, and corrective controls across layers.',
        'Test backups and recovery procedures regularly under realistic conditions.',
      ],
    },
    {
      id: 'intro-5',
      number: 5,
      title: 'Continuous Monitoring & Lifecycle Assurance',
      summary: 'Keeping controls effective from system inception through decommissioning.',
      paragraphs: [
        'Security must accompany every phase of the System Development Life Cycle: initiation, acquisition/development, implementation, operations/maintenance, and disposal.',
        'Continuous monitoring replaces static multi-year compliance snapshots with automated configuration checks, vulnerability telemetry, and ongoing authorization decisions.',
        'At end of life, cryptographic erasure and media sanitization ensure retired storage never leaks historical records.',
      ],
      keyTakeaways: [
        'Embed security reviews across all SDLC phases including disposal.',
        'Use automated telemetry to verify control health continuously.',
      ],
    },
  ],

  'nist-container-security': [
    {
      id: 'cont-1',
      number: 1,
      title: 'Container Architecture & Threat Landscape',
      summary: 'How shared host kernels alter isolation assumptions compared to virtual machines.',
      diagram: 'App Code → Container Runtime → Shared Host Kernel → Hardware',
      paragraphs: [
        'Unlike hypervisor-based virtual machines that run separate guest operating systems, containers share the underlying host Linux kernel via namespaces and cgroups. A kernel privilege escalation or overly permissive capability inside one container can compromise neighboring workloads.',
        'NIST SP 800-190 maps risks across five core tiers: images, registries, orchestrators, individual containers, and the host OS.',
        'Treating containers as lightweight security sandboxes without kernel hardening or network segmentation leaves lateral-movement paths wide open.',
      ],
      keyTakeaways: [
        'Containers share a host kernel; never run untrusted multi-tenant code without additional isolation.',
        'Assess threats across image, registry, orchestrator, runtime, and host layers.',
      ],
    },
    {
      id: 'cont-2',
      number: 2,
      title: 'Image & Registry Countermeasures',
      summary: 'Minimal base images, vulnerability scanning, and immutable digest pinning.',
      diagram: 'Minimal Base → SBOM & CVE Scan → Signed Digest → Private Registry',
      paragraphs: [
        'Every unnecessary binary, shell, or package inside a container image expands the post-exploitation toolkit available to an attacker. Minimal distroless or scratch images dramatically reduce CVE counts and runtime blast radius.',
        'Images must never embed API keys, TLS private keys, or database passwords in build layers. Secrets belong in runtime secret managers mounted dynamically into memory.',
        'Registries should enforce vulnerability gates, require cryptographic image signatures, and deploy workloads by immutable SHA-256 digest rather than mutable tags like :latest.',
      ],
      keyTakeaways: [
        'Use minimal distroless images and remove build tools from runtime stages.',
        'Pin deployments by cryptographic digest and verify signatures before pull.',
      ],
    },
    {
      id: 'cont-3',
      number: 3,
      title: 'Orchestrator & Runtime Hardening',
      summary: 'Least-privilege RBAC, pod security contexts, and east-west network policies.',
      paragraphs: [
        'Orchestrators like Kubernetes centralize powerful control planes. Administrative APIs must enforce strict RBAC, short-lived credentials, audit logging, and private control-plane access.',
        'At runtime, containers should run as non-root users with read-only root filesystems, dropped Linux capabilities, and strict seccomp/AppArmor profiles. Privileged flags and hostPath mounts should be blocked by admission controllers.',
        'Default-deny NetworkPolicies prevent a compromised frontend pod from reaching internal databases or metadata endpoints unnecessarily.',
      ],
      keyTakeaways: [
        'Drop all unneeded capabilities, run non-root, and mount root filesystems read-only.',
        'Enforce default-deny NetworkPolicies between application namespaces.',
      ],
    },
    {
      id: 'cont-4',
      number: 4,
      title: 'Host OS & Hardware Root of Trust',
      summary: 'Hardening minimal container-optimized hosts and isolating runtime kernels.',
      paragraphs: [
        'Dedicated container-optimized host operating systems minimize attack surface by shipping read-only OS partitions, automatic atomic updates, and only the services required to run the container runtime.',
        'When running untrusted workloads, sandboxed runtimes such as gVisor or Kata Containers insert an additional syscall boundary or micro-VM between containers and the host kernel.',
        'Centralized node telemetry monitors unexpected process spawns, container escapes, and outbound C2 connections in real time.',
      ],
      keyTakeaways: [
        'Use immutable, container-optimized host OS distributions.',
        'Add micro-VM or syscall sandboxing for high-risk or untrusted workloads.',
      ],
    },
  ],

  'owasp-asvs': [
    {
      id: 'asvs-1',
      number: 1,
      title: 'Verification Levels (L1, L2, L3) & Architecture',
      summary: 'Choosing the right assurance depth and establishing secure design baselines.',
      diagram: 'L1 Baseline → L2 Standard Defense → L3 High-Assurance Critical Systems',
      paragraphs: [
        'The OWASP Application Security Verification Standard (ASVS) provides a rigorous, testable checklist of security requirements for web applications and APIs. Level 1 targets opportunistic threats and can be verified largely via black-box testing.',
        'Level 2 is the recommended baseline for applications handling sensitive user data, PII, or B2B workflows, requiring architectural review alongside testing. Level 3 applies to critical healthcare, financial, and defense infrastructure.',
        'V1 architecture requirements verify threat modeling, clear trust boundaries, and segregation of administrative interfaces.',
      ],
      keyTakeaways: [
        'Target ASVS Level 2 for most production web apps and APIs.',
        'Translate ASVS controls directly into automated CI tests and code review gates.',
      ],
    },
    {
      id: 'asvs-2',
      number: 2,
      title: 'Authentication & Session Management (V2–V3)',
      summary: 'Hardening credential verification, MFA, password resets, and session tokens.',
      paragraphs: [
        'V2 enforces modern password policies: minimum length checks, breached-password screening, and memory-hard hashing (Argon2id or bcrypt)—never arbitrary composition rules or silent truncation.',
        'Multi-factor authentication must resist downgrade and brute-force attacks, while password recovery flows must use cryptographically random, single-use, short-lived tokens.',
        'V3 requires session identifiers generated with at least 64 bits of entropy, rotated upon login or privilege change, and bound to HttpOnly, Secure, SameSite cookies.',
      ],
      keyTakeaways: [
        'Hash passwords with Argon2id and reject known breached credentials.',
        'Rotate session identifiers after authentication and privilege elevation.',
      ],
    },
    {
      id: 'asvs-3',
      number: 3,
      title: 'Access Control & Business Logic (V4)',
      summary: 'Preventing IDOR, BOLA, privilege escalation, and multi-step workflow abuse.',
      diagram: 'Authenticated Subject → Policy Check on Object ID → Least-Privilege Action',
      paragraphs: [
        'Broken access control consistently tops real-world vulnerability charts. ASVS V4 mandates deny-by-default authorization evaluated server-side on every request and every referenced object identifier.',
        'Developers must never trust client-supplied role flags, hidden fields, or JWT claims without verifying ownership against the authoritative database record.',
        'Business logic checks enforce state-machine ordering, atomic transaction locking against race conditions, and anti-automation limits on high-value endpoints.',
      ],
      keyTakeaways: [
        'Verify object ownership on every API handler (preventing IDOR/BOLA).',
        'Enforce atomic state transitions to stop race conditions and step skipping.',
      ],
    },
    {
      id: 'asvs-4',
      number: 4,
      title: 'Validation, Sanitization & Encoding (V5)',
      summary: 'Stopping XSS, SQL injection, command injection, and SSRF at the boundary.',
      paragraphs: [
        'Input validation ensures incoming fields conform strictly to expected types, lengths, ranges, and allowlisted values before business logic runs.',
        'Output encoding must match the exact target context—HTML body, attribute, JavaScript string, URL parameter, or CSS—while rich HTML inputs require a strict allowlist sanitizer like DOMPurify.',
        'Parameterized queries completely neutralize SQL injection, and strict URL scheme/IP allowlisting prevents Server-Side Request Forgery (SSRF).',
      ],
      keyTakeaways: [
        'Use parameterized queries everywhere; never concatenate user input into SQL or shell commands.',
        'Pair context-aware output encoding with a strict Content-Security-Policy.',
      ],
    },
    {
      id: 'asvs-5',
      number: 5,
      title: 'Cryptography, APIs & Configuration (V6–V14)',
      summary: 'Protecting data at rest/transit, REST/GraphQL endpoints, and HTTP security headers.',
      paragraphs: [
        'V6 and V9 require approved authenticated encryption (AES-GCM, ChaCha20-Poly1305) and TLS 1.2+/1.3 with strict certificate validation. Secrets must never reside in source control or client bundles.',
        'V13 covers API security: strict Content-Type enforcement, JSON schema validation, GraphQL query depth/cost caps, and CSRF/Origin protection.',
        'V14 hardens deployments by disabling debug endpoints, stripping stack traces from error responses, and setting Strict-Transport-Security and X-Content-Type-Options.',
      ],
      keyTakeaways: [
        'Cap GraphQL query depth/complexity and validate JSON schemas strictly.',
        'Never expose stack traces, internal keys, or debug routes in production.',
      ],
    },
  ],

  'nist-digital-identity': [
    {
      id: 'did-1',
      number: 1,
      title: 'Digital Identity Model & Risk Assessment',
      summary: 'Separating Identity Assurance (IAL), Authenticator Assurance (AAL), and Federation Assurance (FAL).',
      diagram: 'Enrollment (IAL) → Authentication (AAL) → Federation Assertion (FAL)',
      paragraphs: [
        'NIST SP 800-63-4 decomposes digital identity into three independent assurance dimensions so systems can calibrate friction and security separately.',
        'Identity Assurance Level (IAL) measures confidence that an applicant is who they claim to be during enrollment. Authenticator Assurance Level (AAL) measures confidence that the returning user controls the bound authenticator.',
        'Federation Assurance Level (FAL) governs how securely an Identity Provider (IdP) transmits assertions to Relying Parties (RPs).',
      ],
      keyTakeaways: [
        'Select IAL, AAL, and FAL independently based on application risk.',
        'Avoid demanding excessive identity documents when only pseudonymous continuity is required.',
      ],
    },
    {
      id: 'did-2',
      number: 2,
      title: 'Identity Proofing & Enrollment (IAL1–IAL3)',
      summary: 'Balancing remote verification, fraud detection, and equitable access.',
      paragraphs: [
        'IAL1 requires no formal identity proofing, making it ideal for self-asserted accounts. IAL2 supports remote or in-person verification of authoritative government evidence and biometric or knowledge-based corroboration.',
        'IAL3 requires in-person or supervised remote high-assurance proofing with physical inspection of strong identity documents and biometric binding.',
        'SP 800-63-4 emphasizes equity, accessibility, and privacy-preserving data minimization so verification never traps legitimate users or hoards sensitive scans.',
      ],
      keyTakeaways: [
        'Minimize retention of raw identity documents after verification completes.',
        'Provide accessible fallback paths when automated proofing rejects legitimate applicants.',
      ],
    },
    {
      id: 'did-3',
      number: 3,
      title: 'Authentication & Lifecycle (AAL1–AAL3)',
      summary: 'Phishing-resistant authenticators, FIDO2/WebAuthn, and humane credential policies.',
      paragraphs: [
        'AAL1 permits single-factor authentication; AAL2 requires multi-factor authentication; AAL3 mandates hardware-based cryptographic authenticators that are phishing-resistant and verifier-impersonation resistant.',
        'SP 800-63-4 strongly elevates FIDO2/WebAuthn passkeys and hardware security keys because they cryptographically bind assertions to the exact TLS origin, neutralizing real-time adversary-in-the-middle phishing kits.',
        'Legacy practices such as periodic forced password rotation without breach evidence and arbitrary character-class rules are explicitly deprecated.',
      ],
      keyTakeaways: [
        'Deploy FIDO2/WebAuthn phishing-resistant MFA wherever feasible.',
        'Stop periodic password expiration unless compromise is suspected.',
      ],
    },
    {
      id: 'did-4',
      number: 4,
      title: 'Federation & Assertions (FAL1–FAL3)',
      summary: 'Securing SAML and OpenID Connect tokens between IdPs and Relying Parties.',
      paragraphs: [
        'Federated identity reduces password sprawl by letting a central IdP authenticate users and issue signed assertions to downstream Relying Parties.',
        'FAL1 requires signed bearer assertions; FAL2 adds encrypted assertions or audience-restricted sender validation; FAL3 requires holder-of-key cryptographic binding at the Relying Party.',
        'Strict validation of issuer, audience, nonce, expiration, and redirect URIs prevents token replay and cross-tenant spoofing.',
      ],
      keyTakeaways: [
        'Validate signature, issuer, audience, and expiry on every federated assertion.',
        'Use pairwise pseudonymous identifiers where cross-site tracking should be prevented.',
      ],
    },
  ],

  'nist-forensics-ir': [
    {
      id: 'for-1',
      number: 1,
      title: 'Forensic Process & Methodology',
      summary: 'Collection, examination, analysis, and reporting under strict evidence integrity.',
      diagram: 'Collection → Examination → Analysis → Reporting',
      paragraphs: [
        'NIST SP 800-86 defines a four-phase forensic workflow designed to integrate cleanly into fast-moving incident response operations.',
        'During Collection, responders identify potential evidence sources, acquire forensic copies, and compute cryptographic hashes immediately to prove integrity.',
        'Examination extracts structured artifacts from raw media, Analysis correlates timelines across hosts and identities, and Reporting translates findings into clear technical and legal narratives.',
      ],
      keyTakeaways: [
        'Never examine live original evidence when a verified forensic copy can be used.',
        'Hash acquired images immediately and document every custody handoff.',
      ],
    },
    {
      id: 'for-2',
      number: 2,
      title: 'Data Sources & Volatile Evidence Preservation',
      summary: 'Capturing RAM, running processes, and network sockets before disk acquisition.',
      paragraphs: [
        'Order of volatility dictates capturing the most ephemeral artifacts first: CPU registers and cache, active RAM and decrypted secrets, open network connections, running process tables, and then persistent disks.',
        'Rebooting a compromised server destroys in-memory implants, injected shellcode, and unlinked binaries. Memory acquisition tools let analysts inspect active processes and network sockets offline.',
        'Time synchronization (NTP/UTC normalization) across all systems is critical so file timestamps and event logs align accurately.',
      ],
      keyTakeaways: [
        'Capture volatile memory before powering down or rebooting compromised systems.',
        'Normalize all forensic timelines to UTC.',
      ],
    },
    {
      id: 'for-3',
      number: 3,
      title: 'Network Traffic & Log Correlation',
      summary: 'Reconstructing lateral movement from packet captures, DNS, and authentication logs.',
      paragraphs: [
        'Host disk artifacts rarely tell the whole story. Correlating firewall flow logs, DNS queries, proxy access logs, and identity provider sign-ins exposes initial phishing clicks, C2 beacons, and data staging.',
        'Even when payloads are encrypted with TLS, packet metadata—JA3/JA4 fingerprints, certificate issuers, byte counts, and periodic beacon intervals—reveals anomalous egress.',
        'Centralized, append-only log shipping ensures adversaries cannot erase their tracks by clearing local host logs.',
      ],
      keyTakeaways: [
        'Ship logs off-host in real time so attackers cannot tamper with local audit trails.',
        'Correlate identity, endpoint, and network telemetry to trace full attack paths.',
      ],
    },
    {
      id: 'for-4',
      number: 4,
      title: 'Reporting, Chain of Custody & Legal Readiness',
      summary: 'Writing objective, reproducible reports suitable for executives and courts.',
      paragraphs: [
        'Forensic reports must distinguish clearly between observed facts (verified log entries, hashes, timestamps) and analytical hypotheses.',
        'Chain of custody records track who collected, transported, stored, and analyzed each artifact, including timestamps and verification hashes.',
        'Maintaining repeatable tooling and well-documented procedures preserves credibility if an incident escalates to regulatory notification or litigation.',
      ],
      keyTakeaways: [
        'Separate verifiable artifacts from analytical conclusions in reports.',
        'Preserve complete chain-of-custody records from initial triage onward.',
      ],
    },
  ],

  'nist-sp800-53': [
    {
      id: 'sp53-1',
      number: 1,
      title: 'Control Structure & Outcomes-Based Catalog',
      summary: 'How SP 800-53 Rev. 5 organizes 20 security and privacy control families.',
      diagram: 'Control Family → Base Control → Enhancements → Assessment Procedure',
      paragraphs: [
        'NIST SP 800-53 Rev. 5 provides the most comprehensive catalog of security and privacy safeguards for modern information systems, shifting toward outcome-based controls applicable to cloud, OT, IoT, and enterprise apps.',
        'Each control specifies a concise security statement, supplemental implementation guidance, and optional control enhancements for higher assurance baselines.',
        'By decoupling controls from specific federal terminology, Rev. 5 enables private-sector engineering teams to adopt controls seamlessly alongside ISO 27001 or SOC 2.',
      ],
      keyTakeaways: [
        'Use control enhancements to scale rigor proportionally to system impact.',
        'Map controls directly to automated infrastructure-as-code checks.',
      ],
    },
    {
      id: 'sp53-2',
      number: 2,
      title: 'Access, Identification & System Integrity Families',
      summary: 'Core engineering families: AC, IA, AU, CM, and SI.',
      paragraphs: [
        'Access Control (AC) and Identification & Authentication (IA) govern least privilege, separation of duties, session lock, and MFA. Audit & Accountability (AU) ensures tamper-evident telemetry.',
        'Configuration Management (CM) establishes hardened baselines, change control, and least functionality (disabling unneeded ports and protocols).',
        'System & Information Integrity (SI) enforces timely patching, malware defenses, memory protection, and input validation.',
      ],
      keyTakeaways: [
        'AC, IA, AU, CM, and SI form the operational backbone of resilient systems.',
        'Track configuration drift automatically against signed baselines.',
      ],
    },
    {
      id: 'sp53-3',
      number: 3,
      title: 'Privacy Control Integration & Supply Chain Risk',
      summary: 'Embedding Personally Identifiable Information (PII) processing and SR supply chain controls.',
      paragraphs: [
        'Rev. 5 integrates the Personally Identifiable Information Processing and Transparency (PT) family directly alongside security controls, recognizing that privacy requires enforceable technical architecture rather than policy statements alone.',
        'The Supply Chain Risk Management (SR) family addresses provenance, vendor assessments, component authenticity, and tamper-evident delivery.',
        'Together, PT and SR close major gaps exposed by modern third-party SaaS integrations and open-source dependency chains.',
      ],
      keyTakeaways: [
        'Treat privacy minimization and consent tracking as first-class engineering controls.',
        'Verify third-party component provenance under the SR control family.',
      ],
    },
    {
      id: 'sp53-4',
      number: 4,
      title: 'Tailoring, Baselines & Continuous Assessment',
      summary: 'Adapting low, moderate, and high baselines without checklist bloat.',
      paragraphs: [
        'Applying every control indiscriminately wastes engineering effort. Tailoring adapts Low, Moderate, or High baselines to actual architecture—identifying inherited cloud provider controls, common organizational controls, and system-specific implementations.',
        'NIST SP 800-53A pairs each control with concrete assessment methods (Examine, Interview, Test) so verification produces objective evidence.',
        'Continuous monitoring keeps control posture current as deployments evolve daily.',
      ],
      keyTakeaways: [
        'Inherit shared platform controls cleanly and document system-specific ownership.',
        'Replace annual spreadsheet audits with automated continuous verification.',
      ],
    },
  ],

  'nist-key-management': [
    {
      id: 'km-1',
      number: 1,
      title: 'Cryptographic Key Types & Security Strength',
      summary: 'Matching symmetric, asymmetric, and hash algorithms to equivalent bits of security.',
      diagram: '128-bit Security ≈ AES-128 / ECC P-256 / SHA-256 (Minimum Modern Baseline)',
      paragraphs: [
        'NIST SP 800-57 Part 1 defines security strength in bits so engineers can align symmetric ciphers, asymmetric key sizes, and hash functions consistently.',
        'For modern systems protecting data beyond 2030, a minimum of 128 bits of security strength is standard (e.g., AES-128/256, P-256/Ed25519, SHA-256/384), while legacy 80-bit and 112-bit algorithms like 3DES or 1024-bit RSA are disallowed.',
        'Keys must always be separated by purpose: never reuse the same key for both encryption and digital signing.',
      ],
      keyTakeaways: [
        'Standardize on at least 128-bit security strength (AES-GCM, P-256, SHA-256).',
        'Enforce strict key-usage separation between encryption and signing.',
      ],
    },
    {
      id: 'km-2',
      number: 2,
      title: 'Key States, Cryptoperiods & Transitions',
      summary: 'Managing pre-activation, active, suspended, deactivated, and destroyed key states.',
      paragraphs: [
        'Every cryptographic key follows a strict state machine: Pre-activation, Active (originator and/or recipient usage), Suspended, Deactivated, Compromised, and Destroyed.',
        'A cryptoperiod bounds the time span and data volume a single key may protect, limiting exposure if a key is ever compromised and preventing nonce/block-limit exhaustion.',
        'Short-lived data encryption keys (DEKs) wrapped by envelope key-encryption keys (KEKs) enable seamless rotation without re-encrypting massive databases immediately.',
      ],
      keyTakeaways: [
        'Use envelope encryption (KEK wrapping DEKs) to make rotation practical.',
        'Limit cryptoperiods by both calendar time and encrypted data volume.',
      ],
    },
    {
      id: 'km-3',
      number: 3,
      title: 'Pre-Operational & Operational Protection',
      summary: 'Random bit generation, HSMs, KMS boundaries, and access control.',
      paragraphs: [
        'Key quality depends on Approved Random Bit Generators (SP 800-90A/B/C) seeded with genuine hardware entropy. Predictable seeds invalidate any cipher.',
        'Root keys and private signing keys should reside inside FIPS 140-3 validated Hardware Security Modules (HSMs) or managed cloud KMS boundaries where raw key material cannot be exported.',
        'Strict IAM policies, audit logging, and quorum approvals govern who may invoke wrap, unwrap, or rotate operations.',
      ],
      keyTakeaways: [
        'Generate keys exclusively via vetted OS CSPRNGs or HSM hardware.',
        'Never store plaintext private keys alongside the ciphertext they protect.',
      ],
    },
    {
      id: 'km-4',
      number: 4,
      title: 'Key Destruction, Compromise Recovery & Audit',
      summary: 'Zeroization, crypto-shredding, and emergency revocation playbooks.',
      paragraphs: [
        'When a key reaches end of life, every copy—including backups and memory buffers—must be zeroized so ciphertext becomes permanently unrecoverable (crypto-shredding).',
        'If compromise is suspected, teams immediately transition the key to Compromised state, revoke certificates via CRL/OCSP or short TTLs, rotate dependent credentials, and audit historical decryption logs.',
        'Regular automated rotation drills verify that emergency key replacement never breaks production availability.',
      ],
      keyTakeaways: [
        'Zeroize retired keys across primary stores and backups.',
        'Practice emergency key-revocation and rotation runbooks regularly.',
      ],
    },
  ],

  'cybersecurity-digital-health': [
    {
      id: 'dh-1',
      number: 1,
      title: 'Connected Healthcare & Clinical Attack Surfaces',
      summary: 'Why hospital digitization couples patient safety directly to cybersecurity.',
      diagram: 'Clinical IoT / Wearables → Hospital LAN → EHR Core → Telehealth Cloud',
      paragraphs: [
        'Daniele Giansanti’s open-access investigation examines how telemedicine, electronic health records (EHR), and connected diagnostic systems transform care delivery while widening the healthcare attack surface.',
        'Unlike ordinary enterprise downtime, ransomware or network disruption in a hospital immediately delays imaging, infusion pumps, and emergency triage—turning cyber risk into physical patient safety risk.',
        'Legacy medical devices often run unpatchable embedded operating systems for a decade or more, demanding compensating network controls.',
      ],
      keyTakeaways: [
        'Treat hospital availability and data integrity as direct patient-safety requirements.',
        'Inventory all clinical connected devices before enforcing network segmentation.',
      ],
    },
    {
      id: 'dh-2',
      number: 2,
      title: 'Medical IoT, Firmware & Telemetry Risks',
      summary: 'Securing bedside monitors, wireless protocols, and remote patient telemetry.',
      paragraphs: [
        'Medical Internet of Things (IoMT) devices communicate over Wi-Fi, Bluetooth Low Energy, and proprietary RF links to nurse stations and cloud portals.',
        'Common weaknesses include hardcoded maintenance credentials, unencrypted telemetry, unsigned firmware updates, and exposed debug interfaces.',
        'Manufacturers must ship signed OTA firmware pipelines, unique per-device credentials, and Software Bills of Materials (SBOMs) for rapid vulnerability triage.',
      ],
      keyTakeaways: [
        'Require signed firmware updates and unique device identities on IoMT gear.',
        'Encrypt telemetry end to end between sensors, gateways, and EHR backends.',
      ],
    },
    {
      id: 'dh-3',
      number: 3,
      title: 'Hospital Network Resilience & Governance',
      summary: 'VLAN segmentation, offline clinical fallbacks, and regulatory compliance.',
      paragraphs: [
        'Because clinical devices cannot always be patched rapidly, hospitals isolate IoMT subnets from general staff workstations, guest Wi-Fi, and administrative billing networks.',
        'Immutable offline backups and practiced paper-chart clinical downtime procedures ensure patient care continues safely even during severe cyber incidents.',
        'Governance aligns clinical engineering, IT security, and medical leadership under shared incident response protocols.',
      ],
      keyTakeaways: [
        'Segment medical devices onto dedicated VLANs with strict firewall allowlists.',
        'Rehearse clinical downtime procedures alongside IT disaster recovery drills.',
      ],
    },
    {
      id: 'dh-4',
      number: 4,
      title: 'Patient Safety, Privacy & Actor Responsibilities',
      summary: 'Coordinating regulators, device makers, clinicians, and patients.',
      paragraphs: [
        'Digital health security is a shared ecosystem responsibility across device manufacturers, cloud vendors, healthcare delivery organizations, regulators, and informed patients.',
        'Privacy-by-design safeguards protect sensitive diagnostic histories while maintaining timely access for emergency clinicians.',
        'Clear vulnerability disclosure programs between researchers and medical vendors accelerate fixes without endangering active clinical equipment.',
      ],
      keyTakeaways: [
        'Maintain coordinated vulnerability disclosure channels for medical technologies.',
        'Embed privacy minimization and emergency break-glass auditing in EHR workflows.',
      ],
    },
  ],

  // === Complete Multi-Chapter Guides for "Free at source", "Preview", & Upcoming Titles ===
  'linux-command-line': [
    {
      id: 'tlcl-1',
      number: 1,
      title: 'Shell Navigation & Filesystem Mastery',
      summary: 'Understanding the Linux directory hierarchy, paths, and essential inspection commands.',
      diagram: '/ (root) → /etc (config) · /var/log (logs) · /home (users) · /proc (kernel)',
      paragraphs: [
        'William Shotts introduces the Linux command line as a durable, composable interface for administering servers, analyzing logs, and automating security workflows. Navigating confidently with pwd, ls, cd, file, and less turns opaque systems into inspectable environments.',
        'Understanding /etc configuration files, /var/log audit trails, and virtual /proc process trees gives defenders immediate visibility during incident triage without relying on heavy GUI tools.',
      ],
      keyTakeaways: [
        'Master core navigation and inspection commands (ls -la, find, stat, less).',
        'Know key security directories: /etc, /var/log, /tmp, and /proc.',
      ],
    },
    {
      id: 'tlcl-2',
      number: 2,
      title: 'Permissions, Processes & Redirection',
      summary: 'Chmod/chown privilege boundaries, pipelines, and job control.',
      paragraphs: [
        'Unix security rests on user, group, and world permission bits alongside SUID/SGID and sticky bits. Inspecting permissions prevents unintended world-writable scripts or exposed private SSH keys.',
        'Standard input, output, and error streams let operators chain grep, awk, sort, uniq, and sed into rapid log-triage pipelines.',
      ],
      keyTakeaways: [
        'Audit SUID binaries and world-writable directories regularly.',
        'Compose stdin/stdout pipelines to filter massive access and auth logs fast.',
      ],
    },
    {
      id: 'tlcl-3',
      number: 3,
      title: 'Bash Scripting & Safe Automation',
      summary: 'Writing defensive, repeatable shell scripts with strict error handling.',
      paragraphs: [
        'Well-crafted shell scripts automate backups, certificate checks, and host hardening. Always quote variables ("$var"), enable strict error handling (set -euo pipefail), and avoid parsing untrusted filenames unsafely.',
      ],
      keyTakeaways: [
        'Always quote shell variable expansions to prevent word splitting and globbing bugs.',
        'Use set -euo pipefail in operational automation scripts.',
      ],
    },
  ],

  'owasp-developer-guide': [
    {
      id: 'odg-1',
      number: 1,
      title: 'Secure Engineering Principles & Threat Modeling',
      summary: 'Designing web apps with least privilege, fail-safe defaults, and clear trust boundaries.',
      paragraphs: [
        'The OWASP Developer Guide bridges security theory and day-to-day application code. Every design review begins by mapping entry points, assets, and trust boundaries so developers identify where untrusted data enters privileged flows.',
        'Adopting fail-safe defaults and economy of mechanism keeps security logic simple, auditable, and resistant to edge-case bypasses.',
      ],
      keyTakeaways: [
        'Threat model new features before implementation starts.',
        'Prefer simple, centralized authorization primitives over scattered ad-hoc checks.',
      ],
    },
    {
      id: 'odg-2',
      number: 2,
      title: 'Authentication, Sessions & Access Control',
      summary: 'Implementing resilient login, MFA, and object-level authorization patterns.',
      paragraphs: [
        'Use battle-tested identity libraries rather than hand-rolled crypto or session tokens. Bind sessions to secure HttpOnly cookies, enforce CSRF protections, and authorize every resource access on the server.',
      ],
      keyTakeaways: [
        'Never rely on client-side UI hiding for access control.',
        'Verify tenant and record ownership inside every backend data query.',
      ],
    },
    {
      id: 'odg-3',
      number: 3,
      title: 'Input Handling, APIs & Error Hygiene',
      summary: 'Stopping injection, SSRF, and sensitive data leaks in logs and responses.',
      paragraphs: [
        'Validate schemas strictly at API boundaries, parameterize all database operations, encode outputs for their rendering context, and return generic client errors while logging structured diagnostics internally.',
      ],
      keyTakeaways: [
        'Return generic errors externally; keep stack traces in private server logs.',
        'Sanitize or escape untrusted fields before rendering or querying.',
      ],
    },
  ],

  'owasp-cheat-sheet-series': [
    {
      id: 'ocs-1',
      number: 1,
      title: 'Injection & Cross-Site Scripting Defenses',
      summary: 'Concise defensive recipes for XSS, SQLi, and template injection.',
      paragraphs: [
        'The OWASP Cheat Sheet Series distills complex vulnerability mitigations into direct developer checklists. For XSS, combine context-aware framework auto-escaping with strict DOMPurify profiles and Content-Security-Policy headers.',
        'For SQL injection, enforce parameterized prepared statements and strict allowlists for dynamic column sorting or table identifiers.',
      ],
      keyTakeaways: [
        'Use prepared statements for values and static allowlists for identifiers.',
        'Disable dangerous sinks like innerHTML and eval.',
      ],
    },
    {
      id: 'ocs-2',
      number: 2,
      title: 'SSRF, CSRF & HTTP Security Headers',
      summary: 'Hardening server-side fetchers, state-changing routes, and browser policies.',
      paragraphs: [
        'Prevent SSRF by disallowing private/link-local IP ranges after DNS resolution, disabling HTTP redirects on fetchers, and enforcing strict scheme allowlists.',
        'Mitigate CSRF with SameSite cookies plus synchronizer tokens or custom-header checks on state-changing APIs.',
      ],
      keyTakeaways: [
        'Validate resolved IP addresses against private CIDRs before outbound server fetches.',
        'Enforce SameSite=Lax/Strict cookies and CSRF tokens on state mutations.',
      ],
    },
    {
      id: 'ocs-3',
      number: 3,
      title: 'Authentication, Secrets & API Hardening',
      summary: 'Practical guardrails for JWTs, password storage, and rate limiting.',
      paragraphs: [
        'Never accept alg=none or confuse RS256 public keys with HS256 secrets in JWT verification. Pin expected algorithms explicitly, enforce short token lifetimes, and store secrets strictly in server-side vaults.',
      ],
      keyTakeaways: [
        'Explicitly pin allowed JWT signing algorithms during verification.',
        'Keep all API keys and signing secrets strictly on the server.',
      ],
    },
  ],

  'security-engineering': [
    {
      id: 'se-1',
      number: 1,
      title: 'Adversarial Thinking & Usability',
      summary: 'Why systems fail under malice, error, and mischance—and why human factors decide outcomes.',
      paragraphs: [
        'Ross Anderson’s Security Engineering examines how real systems fail at the intersection of protocols, hardware, human psychology, and organizational incentives.',
        'If security controls make everyday work impossibly slow, users invent workarounds that silently defeat the entire architecture. Good engineering aligns secure paths with natural user behavior.',
      ],
      keyTakeaways: [
        'Design security controls that humans can actually use without workarounds.',
        'Evaluate incentives: who pays for failure versus who controls the safeguard?',
      ],
    },
    {
      id: 'se-2',
      number: 2,
      title: 'Protocols, Cryptography & Access Control',
      summary: 'Avoiding subtle replay, reflection, and key-management flaws in distributed systems.',
      paragraphs: [
        'Most cryptographic failures stem not from broken math, but from protocol state errors, missing freshness nonces, oracle padding leaks, and weak key recovery mechanisms.',
      ],
      keyTakeaways: [
        'Include explicit identities, nonces, and protocol context inside signed messages.',
        'Threat-model recovery and fallback paths just as rigorously as primary logins.',
      ],
    },
    {
      id: 'se-3',
      number: 3,
      title: 'System Resilience, Banking & Critical Infrastructure',
      summary: 'Lessons from payment networks, hardware tamper resistance, and large-scale defense.',
      paragraphs: [
        'Studying high-value targets—banking switches, smart cards, avionics, and cloud platforms—reveals how layered auditability, dual control, and tamper evidence keep systems trustworthy even when individual components fail.',
      ],
      keyTakeaways: [
        'Assume individual nodes will fail or be subverted; design for containment.',
        'Use immutable audit trails to deter and detect insider fraud.',
      ],
    },
  ],

  'google-sre': [
    {
      id: 'sre-1',
      number: 1,
      title: 'Error Budgets & Service Level Objectives',
      summary: 'Balancing feature velocity and reliability through quantitative SLOs.',
      paragraphs: [
        'Site Reliability Engineering treats operations as a software engineering problem. Service Level Objectives (SLOs) define explicit reliability targets, while the remaining margin forms an error budget shared between product and SRE teams.',
        'Targeting 100% availability is counterproductive; error budgets align incentives around controlled risk and automated rollbacks.',
      ],
      keyTakeaways: [
        'Measure user-facing reliability with SLIs and SLOs.',
        'Use error budgets to govern release velocity objectively.',
      ],
    },
    {
      id: 'sre-2',
      number: 2,
      title: 'Incident Command & Effective Alerting',
      summary: 'Eliminating noisy pages and coordinating calm, structured outage response.',
      paragraphs: [
        'Alerts should fire only on actionable, user-impacting symptoms—never noisy transient metrics. During major incidents, clear Incident Command roles separate communication, operations, and planning.',
      ],
      keyTakeaways: [
        'Page engineers only on urgent, actionable user-facing symptoms.',
        'Adopt structured Incident Command roles during high-severity outages.',
      ],
    },
    {
      id: 'sre-3',
      number: 3,
      title: 'Blameless Postmortems & Toil Elimination',
      summary: 'Turning every outage into permanent engineering resilience.',
      paragraphs: [
        'Blameless postmortems assume engineers acted with good intent given available tooling; they fix the missing guardrail or confusing runbook rather than blaming individuals.',
      ],
      keyTakeaways: [
        'Focus postmortems on systemic causes and concrete action items.',
        'Automate repetitive manual toil so engineers focus on reliability improvements.',
      ],
    },
  ],

  'building-secure-reliable-systems': [
    {
      id: 'bsrs-1',
      number: 1,
      title: 'Intersecting Security & Reliability',
      summary: 'Why invisible security breaches and availability outages share common architectural roots.',
      paragraphs: [
        'Security and reliability reinforce one another: least privilege limits blast radius during both attacker intrusions and accidental misconfigurations. Graceful degradation and safe rollbacks keep systems resilient under active attack.',
      ],
      keyTakeaways: [
        'Design architectures where security boundaries also contain accidental failures.',
        'Invest in simple, observable invariants across distributed services.',
      ],
    },
    {
      id: 'bsrs-2',
      number: 2,
      title: 'Least Privilege, Zero Trust & Safe Changes',
      summary: 'Eliminating standing admin access and validating production mutations.',
      paragraphs: [
        'Just-in-time privilege elevation, multi-party authorization (MPA) for destructive actions, and canary rollouts prevent both compromised accounts and bad config pushes from taking down entire fleets.',
      ],
      keyTakeaways: [
        'Require multi-party approval for high-impact production or IAM changes.',
        'Replace standing root access with audited, time-bound elevation.',
      ],
    },
    {
      id: 'bsrs-3',
      number: 3,
      title: 'Crisis Response & Disaster Recovery',
      summary: 'Testing recovery from ransomware, credential compromise, and region loss.',
      paragraphs: [
        'Backups and incident playbooks only count if tested under realistic stress. Chaos engineering and security game-days expose hidden dependencies before real adversaries do.',
      ],
      keyTakeaways: [
        'Run combined security + reliability disaster recovery exercises.',
        'Keep recovery control planes isolated from primary production identity providers.',
      ],
    },
  ],

  'web-hacking-101': [
    {
      id: 'wh101-1',
      number: 1,
      title: 'How Real Bug Bounty Reports Work',
      summary: 'Bridging textbook vulnerability theory and real production bug hunting.',
      diagram: 'Target Mapping → Hypothesis → Minimal PoC → Clear Impact Report',
      paragraphs: [
        'Peter Yaworski breaks down dozens of real disclosed HackerOne and Bugcrowd reports to show how hunters actually uncover flaws in production apps. Rarely does a single automated payload win a bounty; instead, understanding how features interact reveals overlooked edge cases.',
        'New researchers learn to start with deep application mapping—creating two test accounts, watching every HTTP request in an intercepting proxy, and asking what happens when IDs, roles, or states are swapped.',
      ],
      keyTakeaways: [
        'Always test with two separate accounts to spot cross-user authorization gaps.',
        'Focus on impact and clear reproduction steps rather than noisy scanner output.',
      ],
    },
    {
      id: 'wh101-2',
      number: 2,
      title: 'IDOR, Open Redirects & OAuth Chaining',
      summary: 'Turning seemingly minor misconfigurations into high-impact account takeovers.',
      paragraphs: [
        'Insecure Direct Object References (IDOR) appear wherever an endpoint trusts a user-supplied numeric ID, UUID, or filename without verifying ownership. Even leaked UUIDs inside public share links or notifications can unlock critical data exposure.',
        'Open redirects on trusted domains frequently become critical when chained with OAuth redirect_uri validation to steal authorization codes or tokens.',
      ],
      keyTakeaways: [
        'Check every GET, POST, PUT, and DELETE endpoint for missing object ownership checks.',
        'Test how open redirects interact with SSO and OAuth callback flows.',
      ],
    },
    {
      id: 'wh101-3',
      number: 3,
      title: 'XSS, CSRF & Writing Winning Reports',
      summary: 'Demonstrating reproducible business impact safely and responsibly.',
      paragraphs: [
        'When testing stored or DOM-based XSS, use benign proof-of-concept markers like alert(document.domain) on your own test account—never touch real user data. Explain the exact worst-case impact concisely so triage engineers can reproduce and reward the report quickly.',
      ],
      keyTakeaways: [
        'Keep proofs of concept minimal, non-destructive, and confined to test accounts.',
        'Include clean HTTP request/response snippets and exact remediation advice.',
      ],
    },
  ],

  'real-world-bug-hunting': [
    {
      id: 'rwbh-1',
      number: 1,
      title: 'Application Reconnaissance & Proxy Workflow',
      summary: 'Reading JavaScript bundles, API routes, and multi-role permissions systematically.',
      paragraphs: [
        'In this field guide, Peter Yaworski emphasizes understanding the target business deeply. Inspecting frontend JavaScript chunks often reveals undocumented admin endpoints, beta flags, and GraphQL queries missing from standard navigation.',
      ],
      keyTakeaways: [
        'Inspect client-side bundles and network traffic for hidden API routes.',
        'Document every user role and permission boundary before probing.',
      ],
    },
    {
      id: 'rwbh-2',
      number: 2,
      title: 'XXE, SSRF & Template Injection',
      summary: 'Probing document parsers, webhooks, and server-side renderers safely.',
      paragraphs: [
        'XML parsers accepting external entities (XXE), PDF generators rendering user HTML, and webhook integrations fetching arbitrary URLs frequently expose internal metadata services or local files.',
      ],
      keyTakeaways: [
        'Test file uploaders (SVG, DOCX, XML) for parser-level vulnerabilities.',
        'Verify outbound webhook URLs against SSRF protections.',
      ],
    },
    {
      id: 'rwbh-3',
      number: 3,
      title: 'Business Logic & Race Conditions',
      summary: 'Finding flaws automated scanners cannot detect.',
      paragraphs: [
        'Coupons, wallet transfers, invite links, and multi-step checkouts rely on strict ordering and atomicity. Sending parallel requests or replaying earlier workflow tokens often reveals high-severity logic bugs.',
      ],
      keyTakeaways: [
        'Test single-use tokens and balance transfers for race conditions.',
        'Try skipping intermediate steps in multi-page verification flows.',
      ],
    },
  ],

  'bug-bounty-bootcamp': [
    {
      id: 'bbb-1',
      number: 1,
      title: 'Reconnaissance & Attack Surface Discovery',
      summary: 'Finding forgotten subdomains, staging environments, and unindexed endpoints.',
      paragraphs: [
        'Vickie Li outlines a disciplined recon pipeline combining passive certificate transparency logs, DNS enumeration, and content discovery to locate forgotten assets where security patching lags behind flagship apps.',
      ],
      keyTakeaways: [
        'Look for forgotten staging subdomains and legacy API versions.',
        'Respect program scope rules strictly before sending active traffic.',
      ],
    },
    {
      id: 'bbb-2',
      number: 2,
      title: 'Web, API & Mobile Bug Classes',
      summary: 'Testing Burp Suite workflows, SSRF, SQLi, and mobile API traffic.',
      paragraphs: [
        'Using intercepting proxies, researchers test how mobile and web clients exchange session tokens, refresh claims, and handle malformed JSON or GraphQL queries.',
      ],
      keyTakeaways: [
        'Mobile backends often expose older, less-hardened API endpoints.',
        'Automate repetitive parameter fuzzing thoughtfully without flooding targets.',
      ],
    },
    {
      id: 'bbb-3',
      number: 3,
      title: 'Responsible Disclosure & Career Strategy',
      summary: 'Building reputation, avoiding duplicates, and communicating with triage teams.',
      paragraphs: [
        'Focusing deeply on a few complex programs beats spraying low-effort payloads across hundreds of targets. Clear, empathetic communication builds long-term trust with security teams.',
      ],
      keyTakeaways: [
        'Go deep on complex features rather than chasing easy surface bugs.',
        'Respond promptly and professionally to triage clarification requests.',
      ],
    },
  ],

  'hacking-apis': [
    {
      id: 'hapi-1',
      number: 1,
      title: 'API Recon & OpenAPI / Swagger Discovery',
      summary: 'Enumerating REST and GraphQL endpoints, versions, and schemas.',
      paragraphs: [
        'Corey J. Ball demonstrates how API documentation, Postman collections, and GraphQL introspection expose complete schemas—including deprecated v1 endpoints lacking modern rate limits or auth middleware.',
      ],
      keyTakeaways: [
        'Compare v1/v2/v3 endpoints for inconsistent authorization enforcement.',
        'Map every parameter type and schema constraint.',
      ],
    },
    {
      id: 'hapi-2',
      number: 2,
      title: 'BOLA, BFLA & Mass Assignment',
      summary: 'Exploiting OWASP API Top 10 authorization and object-property flaws.',
      paragraphs: [
        'Broken Object Level Authorization (BOLA) and Broken Function Level Authorization (BFLA) dominate API bug bounties. Testing whether a normal user can invoke admin HTTP methods or supply extra JSON properties like isAdmin=true uncovers critical privilege bugs.',
      ],
      keyTakeaways: [
        'Test every object ID across different user tokens (BOLA).',
        'Probe PUT/PATCH bodies with privileged properties discovered in GET responses.',
      ],
    },
    {
      id: 'hapi-3',
      number: 3,
      title: 'JWT Attacks & Rate-Limit Bypasses',
      summary: 'Auditing token claims, signatures, and API gateway controls.',
      paragraphs: [
        'Inspect JWT headers and claims for weak HMAC secrets, key-injection headers (jku/kid), missing expiration checks, and overly permissive gateway IP-spoofing headers.',
      ],
      keyTakeaways: [
        'Verify token signatures, issuer, and expiry on every microservice.',
        'Enforce rate limiting by authenticated identity as well as IP.',
      ],
    },
  ],

  'web-app-hackers-handbook': [
    {
      id: 'wahh-1',
      number: 1,
      title: 'Core Defense & Mapping the Application',
      summary: 'Why client-side controls never protect server state.',
      paragraphs: [
        'Stuttard and Pinto establish the foundational axiom of web security: all user input is untrusted. Mapping every page, hidden form, cookie, and header creates a complete blueprint of the attack surface.',
      ],
      keyTakeaways: [
        'Map every entry point, state transition, and server technology before attacking.',
        'Client-side validation is for UX only; security lives on the server.',
      ],
    },
    {
      id: 'wahh-2',
      number: 2,
      title: 'Attacking Authentication & Session State',
      summary: 'Testing login logic, session randomness, and privilege transitions.',
      paragraphs: [
        'Systematic testing probes username enumeration, weak recovery flows, predictable session tokens, and insecure cookie attributes across HTTP and HTTPS.',
      ],
      keyTakeaways: [
        'Audit multi-step login and password reset state machines for bypasses.',
        'Verify session tokens expire properly on server-side logout.',
      ],
    },
    {
      id: 'wahh-3',
      number: 3,
      title: 'Injection, Path Traversal & Client-Side Attacks',
      summary: 'Comprehensive methodology across SQLi, command injection, and XSS.',
      paragraphs: [
        'Testing every parameter systematically—query strings, JSON keys, HTTP headers, and filenames—uncovers subtle injection sinks and path-traversal bugs in file downloaders.',
      ],
      keyTakeaways: [
        'Test headers like User-Agent and X-Forwarded-For as potential injection vectors.',
        'Pair static and dynamic review to catch second-order injection flaws.',
      ],
    },
  ],

  'black-hat-graphql': [
    {
      id: 'bhg-1',
      number: 1,
      title: 'GraphQL Architecture & Schema Recon',
      summary: 'Reconstructing schemas via introspection and field-suggestion probing.',
      paragraphs: [
        'Nick Aleks and Dolev Farhi explain how GraphQL exposes rich typed graphs through a single /graphql endpoint. Even when introspection is disabled, error-message field suggestions often leak hidden queries and mutations.',
      ],
      keyTakeaways: [
        'Disable introspection and field suggestions in production schemas.',
        'Audit every query, mutation, and subscription independently.',
      ],
    },
    {
      id: 'bhg-2',
      number: 2,
      title: 'Batching, Aliasing & Denial of Service',
      summary: 'Abusing nested circular queries and array batching to bypass rate limits.',
      paragraphs: [
        'Sending 500 aliased login mutations inside a single HTTP POST request can defeat traditional per-request rate limiters unless query cost analysis and depth caps are enforced.',
      ],
      keyTakeaways: [
        'Enforce strict query depth, complexity cost, and alias limits.',
        'Apply rate limiting per resolver operation, not solely per HTTP request.',
      ],
    },
    {
      id: 'bhg-3',
      number: 3,
      title: 'Resolver Authorization & Injection',
      summary: 'Securing nested edges and custom GraphQL scalars.',
      paragraphs: [
        'Checking auth only on the root query often leaves nested object edges exposed. Authorization must execute inside every resolver or data-loader layer.',
      ],
      keyTakeaways: [
        'Enforce authorization at the data/resolver layer for every nested field.',
        'Validate custom scalars and arguments against injection payloads.',
      ],
    },
  ],

  'ghost-in-the-wires': [
    {
      id: 'gitw-1',
      number: 1,
      title: 'Social Engineering & Human Trust',
      summary: 'Why pretexting bypasses technical firewalls.',
      paragraphs: [
        'Kevin Mitnick recounts how calm social engineering, insider terminology, and helpdesk pretexting unlocked corporate networks long before sophisticated malware was needed.',
      ],
      keyTakeaways: [
        'Train staff to verify caller identity out-of-band before resetting credentials.',
        'Recognize urgency and authority framing as classic pretexting signals.',
      ],
    },
    {
      id: 'gitw-2',
      number: 2,
      title: 'Telecom Phreaking & Early Intrusion Tradecraft',
      summary: 'Understanding legacy signaling assumptions and operational security.',
      paragraphs: [
        'Tracing how early phone switches and corporate dial-in modems were explored illustrates a timeless lesson: legacy trust assumptions persist far longer than engineers realize.',
      ],
      keyTakeaways: [
        'Retire legacy remote-access and out-of-band maintenance modems.',
        'Audit operational habits as carefully as software configurations.',
      ],
    },
    {
      id: 'gitw-3',
      number: 3,
      title: 'Defending Organizations Against Pretexting',
      summary: 'Building verification culture that empowers employees to say no.',
      paragraphs: [
        'Technical controls like FIDO2 hardware keys and strict callback verification remove ambiguity so helpful employees are never forced to guess whether a request is genuine.',
      ],
      keyTakeaways: [
        'Replace knowledge-based helpdesk checks with cryptographic verification.',
        'Reward staff who verify unusual executive requests before acting.',
      ],
    },
  ],

  'art-of-deception': [
    {
      id: 'aod-1',
      number: 1,
      title: 'Anatomy of a Social Engineering Attack',
      summary: 'Reconnaissance, rapport building, exploitation, and execution.',
      paragraphs: [
        'Kevin Mitnick and William L. Simon dissect how attackers gather public org charts, vendor names, and internal jargon to sound indistinguishable from trusted colleagues.',
      ],
      keyTakeaways: [
        'Limit public exposure of internal tool names and helpdesk procedures.',
        'Treat unsolicited credential or transfer requests with default skepticism.',
      ],
    },
    {
      id: 'aod-2',
      number: 2,
      title: 'Helpdesk, Vendor & Executive Impersonation',
      summary: 'Common scenarios where helpfulness turns into breach entry.',
      paragraphs: [
        'Attackers frequently impersonate new hires locked out before a deadline or IT vendors requesting temporary VPN activation. Written verification workflows close these gaps.',
      ],
      keyTakeaways: [
        'Mandate two-channel verification for MFA resets and wire changes.',
        'Never issue temporary passwords over unverified phone calls.',
      ],
    },
    {
      id: 'aod-3',
      number: 3,
      title: 'Security Awareness & Policy Design',
      summary: 'Designing friction-right policies employees actually follow.',
      paragraphs: [
        'Effective awareness relies on realistic scenarios and blameless reporting channels so staff flag suspicious outreach immediately.',
      ],
      keyTakeaways: [
        'Provide a one-click phishing and pretext reporting channel.',
        'Combine awareness training with phishing-resistant MFA.',
      ],
    },
  ],

  'threat-intel-healthcare': [
    {
      id: 'tih-1',
      number: 1,
      title: 'Healthcare Threat Landscape & Cloud Trust',
      summary: 'Evaluating ransomware, data brokers, and clinical cloud dependencies.',
      paragraphs: [
        'Modern healthcare delivery spans hospital networks, cloud EHRs, and connected diagnostic devices. Sharing structured threat intelligence across regional clinics detects coordinated campaigns earlier.',
      ],
      keyTakeaways: [
        'Join sector ISACs to receive early indicators of healthcare-targeted campaigns.',
        'Evaluate cloud trust boundaries for every clinical SaaS integration.',
      ],
    },
    {
      id: 'tih-2',
      number: 2,
      title: 'Zero Trust & Federated Intel Sharing',
      summary: 'Exchanging indicators safely without leaking protected health information.',
      paragraphs: [
        'STIX/TAXII pipelines allow hospitals to share attacker infrastructure and TTPs while preserving strict patient privacy and HIPAA/GDPR compliance.',
      ],
      keyTakeaways: [
        'Automate indicator ingestion into SIEM and firewall blocklists.',
        'Strip any patient identifiers from shared incident artifacts.',
      ],
    },
    {
      id: 'tih-3',
      number: 3,
      title: 'Resilient Clinical Cloud Operations',
      summary: 'Continuous posture checks and rapid containment playbooks.',
      paragraphs: [
        'Combining cloud identity monitoring with automated clinical endpoint isolation protects care continuity under active attack.',
      ],
      keyTakeaways: [
        'Monitor cloud identity anomalies alongside hospital endpoint EDR.',
        'Keep immutable backups tested for rapid clinical recovery.',
      ],
    },
  ],

  'ai-driven-cybersecurity': [
    {
      id: 'aidc-1',
      number: 1,
      title: 'Machine Learning Foundations for Security Telemetry',
      summary: 'Supervised, unsupervised, and anomaly-detection pipelines for SOC data.',
      paragraphs: [
        'Iqbal H. Sarker outlines how feature engineering over network flows, endpoint processes, and authentication events powers modern behavioral detection beyond static signatures.',
      ],
      keyTakeaways: [
        'Clean, labeled telemetry matters more than model complexity.',
        'Pair ML anomaly scores with deterministic Sigma/YARA context.',
      ],
    },
    {
      id: 'aidc-2',
      number: 2,
      title: 'Phishing, Malware & Intrusion Classification',
      summary: 'Applying NLP and tabular classifiers to alert triage.',
      paragraphs: [
        'Clustering correlated alerts and scoring suspicious email intent helps human analysts focus on genuine high-risk compromises.',
      ],
      keyTakeaways: [
        'Track false-positive rates closely to avoid analyst alert fatigue.',
        'Provide explainable feature rationales alongside model predictions.',
      ],
    },
    {
      id: 'aidc-3',
      number: 3,
      title: 'Adversarial Robustness & Model Drift',
      summary: 'Defending security models against evasion and shifting attacker TTPs.',
      paragraphs: [
        'Attackers adapt rapidly to static thresholds; continuous retraining, drift monitoring, and human-in-the-loop verification keep detection pipelines trustworthy.',
      ],
      keyTakeaways: [
        'Monitor feature drift as infrastructure and software evolve.',
        'Never rely on unverified automated blocking without rollback safeguards.',
      ],
    },
  ],

  'critical-security-controls': [
    {
      id: 'csc-1',
      number: 1,
      title: 'Asset Inventory & Software Control',
      summary: 'Knowing every hardware host, cloud workload, and installed binary.',
      paragraphs: [
        'Dr. Jason Edwards emphasizes CIS Controls 1 and 2: you cannot protect shadow servers or forgotten SaaS apps you do not inventory continuously.',
      ],
      keyTakeaways: [
        'Maintain automated, real-time hardware and software inventories.',
        'Remove unauthorized or unsupported software promptly.',
      ],
    },
    {
      id: 'csc-2',
      number: 2,
      title: 'Vulnerability Management & Secure Configuration',
      summary: 'Prioritized patching, hardened baselines, and least-privilege accounts.',
      paragraphs: [
        'Pairing CIS benchmarks with risk-based vulnerability remediation closes common initial-access avenues before attackers exploit public advisories.',
      ],
      keyTakeaways: [
        'Enforce hardened configuration baselines across servers and endpoints.',
        'Restrict local administrator privileges strictly.',
      ],
    },
    {
      id: 'csc-3',
      number: 3,
      title: 'Audit Logging, Recovery & Defense Testing',
      summary: 'Centralized logs, tested backups, and regular tabletop exercises.',
      paragraphs: [
        'Consistent audit logging and immutable offline backups turn potentially catastrophic intrusions into recoverable operational events.',
      ],
      keyTakeaways: [
        'Verify backup restoration integrity on a recurring schedule.',
        'Test incident response playbooks with realistic adversary scenarios.',
      ],
    },
  ],

  'open-source-soc': [
    {
      id: 'ossoc-1',
      number: 1,
      title: 'Designing an Open-Source SOC Architecture',
      summary: 'Combining Wazuh, Suricata, Zeek, and Elastic/OpenSearch cleanly.',
      paragraphs: [
        'Alfred Basta, Nadine Basta, and Waqar Anwar walk through assembling a full-visibility Security Operations Center using open-source telemetry collectors, IDS sensors, and scalable log pipelines.',
      ],
      keyTakeaways: [
        'Combine host EDR telemetry (Wazuh) with network metadata (Zeek/Suricata).',
        'Normalize event schemas early so detection rules stay portable.',
      ],
    },
    {
      id: 'ossoc-2',
      number: 2,
      title: 'Detection Engineering with Sigma & Case Triage',
      summary: 'Writing vendor-agnostic rules and managing alerts in TheHive.',
      paragraphs: [
        'Sigma rules let teams express behavioral detections once and compile them to multiple SIEM backends, while SOAR playbooks enrich observables automatically inside case queues.',
      ],
      keyTakeaways: [
        'Version-control detection rules in Git with automated test fixtures.',
        'Automate IP/hash enrichment to speed up analyst triage.',
      ],
    },
    {
      id: 'ossoc-3',
      number: 3,
      title: 'Tuning, Retention & Operational Metrics',
      summary: 'Reducing noise and measuring mean time to detect and contain.',
      paragraphs: [
        'Sustainable SOCs prune noisy rules ruthlessly and focus alert queues on high-fidelity behavioral chains.',
      ],
      keyTakeaways: [
        'Track rule precision alongside detection coverage.',
        'Retain authentication and DNS logs long enough to support multi-month investigations.',
      ],
    },
  ],

  'mitre-attack-alignment': [
    {
      id: 'mitre-1',
      number: 1,
      title: 'Mapping Telemetry to ATT&CK Techniques',
      summary: 'Moving beyond brittle IP/hash IOCs to adversary behavior.',
      paragraphs: [
        'Rebecca Blair demonstrates how aligning logs with MITRE ATT&CK tactics and techniques highlights blind spots—revealing where credential dumping or scheduled-task persistence would go unseen.',
      ],
      keyTakeaways: [
        'Audit data-source coverage against high-priority ATT&CK techniques.',
        'Focus on behavioral TTPs that survive attacker infrastructure rotation.',
      ],
    },
    {
      id: 'mitre-2',
      number: 2,
      title: 'Detection Engineering & Purple Teaming',
      summary: 'Validating rules continuously with Atomic Red Team simulations.',
      paragraphs: [
        'Purple-team exercises execute controlled technique emulations to verify whether telemetry arrives in the SIEM, triggers the intended alert, and reaches the analyst dashboard within SLA.',
      ],
      keyTakeaways: [
        'Validate every detection rule with repeatable adversary emulation tests.',
        'Document expected telemetry fields and false-positive exclusions.',
      ],
    },
    {
      id: 'mitre-3',
      number: 3,
      title: 'Threat-Informed Defense Roadmaps',
      summary: 'Prioritizing security investments by real adversary groups.',
      paragraphs: [
        'Profiling threat actors relevant to your industry turns the giant ATT&CK matrix into an actionable quarterly engineering roadmap.',
      ],
      keyTakeaways: [
        'Prioritize techniques used by threats targeting your sector and stack.',
        'Re-score coverage heatmaps after major infrastructure changes.',
      ],
    },
  ],

  'practical-iot-hacking': [
    {
      id: 'iot-1',
      number: 1,
      title: 'Hardware Recon & Serial Interfaces',
      summary: 'Identifying UART, JTAG, SPI flash chips, and PCB debug headers.',
      paragraphs: [
        'Fotios Chantzis et al. introduce embedded hardware auditing from opening enclosures and reading chip datasheets to connecting logic analyzers and UART serial consoles safely.',
      ],
      keyTakeaways: [
        'Disable or fuse debug interfaces (JTAG/UART) before shipping consumer hardware.',
        'Verify logic voltage levels carefully before probing PCB headers.',
      ],
    },
    {
      id: 'iot-2',
      number: 2,
      title: 'Firmware Extraction & Emulation',
      summary: 'Unpacking filesystems with binwalk and auditing embedded web/API services.',
      paragraphs: [
        'Extracted firmware images frequently reveal hardcoded root credentials, outdated busybox/web binaries, and command injection flaws in local setup portals.',
      ],
      keyTakeaways: [
        'Encrypt or sign firmware updates and avoid shared hardcoded credentials.',
        'Audit embedded web daemons for memory corruption and command injection.',
      ],
    },
    {
      id: 'iot-3',
      number: 3,
      title: 'Wireless Protocols & Companion Clouds',
      summary: 'Analyzing BLE, Zigbee, SDR radio, and mobile/cloud APIs.',
      paragraphs: [
        'IoT security spans the full loop from RF pairing to mobile app BLE commands and cloud MQTT brokers.',
      ],
      keyTakeaways: [
        'Enforce authenticated pairing and per-device certificates across BLE and MQTT.',
        'Validate cloud API authorization independently of mobile app checks.',
      ],
    },
  ],

  'serious-cryptography': [
    {
      id: 'sc-1',
      number: 1,
      title: 'Randomness, Stream & Block Ciphers',
      summary: 'Why authenticated encryption (AEAD) replaces raw CBC/ECB modes.',
      paragraphs: [
        'Jean-Philippe Aumasson demystifies modern cryptography by showing why unauthenticated ciphers fail in practice. Authenticated Encryption with Associated Data (AES-GCM, ChaCha20-Poly1305) delivers both confidentiality and integrity.',
      ],
      keyTakeaways: [
        'Always use AEAD ciphers like AES-GCM or ChaCha20-Poly1305.',
        'Never reuse a nonce with the same key.',
      ],
    },
    {
      id: 'sc-2',
      number: 2,
      title: 'Hashing, MACs & Public-Key Cryptography',
      summary: 'Choosing SHA-256/BLAKE3, HMAC, and Ed25519/X25519 safely.',
      paragraphs: [
        'Understanding length-extension hazards, password hashing with Argon2, and elliptic-curve implementation pitfalls keeps production systems clear of subtle side-channel and padding-oracle flaws.',
      ],
      keyTakeaways: [
        'Use Argon2id for passwords and SHA-256/BLAKE3 for general integrity.',
        'Rely on vetted high-level libraries like libsodium rather than raw primitives.',
      ],
    },
    {
      id: 'sc-3',
      number: 3,
      title: 'TLS, Quantum Threats & Crypto Hygiene',
      summary: 'Preparing systems for post-quantum standards and clean crypto agility.',
      paragraphs: [
        'Modern protocols embrace forward secrecy and crypto agility so systems can adopt NIST post-quantum key encapsulation (ML-KEM) smoothly.',
      ],
      keyTakeaways: [
        'Design protocol negotiation for clean algorithm upgrades.',
        'Protect private keys against timing and side-channel leaks.',
      ],
    },
  ],

  'practical-malware-analysis': [
    {
      id: 'pma-1',
      number: 1,
      title: 'Safe Lab Isolation & Basic Static Analysis',
      summary: 'Inspecting PE headers, strings, imports, and hashes in isolated VMs.',
      paragraphs: [
        'Michael Sikorski and Andrew Honig walk through building air-gapped virtual labs with snapshots before inspecting suspicious binaries via strings, import tables, and packer signatures.',
      ],
      keyTakeaways: [
        'Analyze unknown binaries exclusively inside isolated, snapshot-backed VMs.',
        'Import tables and section entropy quickly reveal packed or obfuscated samples.',
      ],
    },
    {
      id: 'pma-2',
      number: 2,
      title: 'Dynamic Behavioral Monitoring',
      summary: 'Observing registry changes, process injection, and simulated network C2.',
      paragraphs: [
        'Running samples alongside Process Monitor, Process Explorer, and simulated DNS/HTTP responders uncovers dropped payloads, persistence keys, and C2 protocols.',
      ],
      keyTakeaways: [
        'Capture clean baseline snapshots before executing any sample.',
        'Use simulated network services to observe beacon handshakes safely.',
      ],
    },
    {
      id: 'pma-3',
      number: 3,
      title: 'Disassembly, Debugging & Anti-Analysis',
      summary: 'Recognizing x86 calling conventions, API hashing, and VM-detection tricks.',
      paragraphs: [
        'Deep static disassembly paired with interactive debugging unpacks encrypted strings and reveals the exact logic behind credential stealers and rootkits.',
      ],
      keyTakeaways: [
        'Identify common anti-debugging and sandbox-evasion checks.',
        'Extract host and network indicators to strengthen enterprise detections.',
      ],
    },
  ],

  'art-of-memory-forensics': [
    {
      id: 'amf-1',
      number: 1,
      title: 'Volatile Memory Architecture & Acquisition',
      summary: 'Why RAM captures fileless threats invisible to disk scanners.',
      paragraphs: [
        'Michael Hale Ligh et al. show how modern intrusions execute entirely in memory—injecting DLLs, unhooking EDR, and holding decrypted keys in RAM while leaving minimal disk traces.',
      ],
      keyTakeaways: [
        'Acquire raw memory images early during suspected server compromise.',
        'Use page-table and kernel-pool structures to spot hidden processes.',
      ],
    },
    {
      id: 'amf-2',
      number: 2,
      title: 'Process Injection, Handles & Network Sockets',
      summary: 'Uncovering hollowed processes and unauthorized memory regions.',
      paragraphs: [
        'Comparing active process lists against thread and memory-protection flags (PAGE_EXECUTE_READWRITE) exposes process hollowing and reflective DLL injection cleanly.',
      ],
      keyTakeaways: [
        'Inspect executable unbacked memory regions inside legitimate host processes.',
        'Correlate open sockets directly back to owning process structures.',
      ],
    },
    {
      id: 'amf-3',
      number: 3,
      title: 'Kernel Rootkits & Artifact Extraction',
      summary: 'Detecting SSDT hooks, callbacks, and malicious drivers.',
      paragraphs: [
        'Auditing kernel callback tables, loaded drivers, and registry hives in memory exposes stealthy persistence mechanisms that hide from live OS APIs.',
      ],
      keyTakeaways: [
        'Cross-verify live API views against raw kernel data structures.',
        'Document Volatility plugin findings into reproducible DFIR timelines.',
      ],
    },
  ],

  'black-hat-python': [
    {
      id: 'bhp-1',
      number: 1,
      title: 'Raw Sockets, Sniffing & Network Automation',
      summary: 'Building custom TCP/UDP clients, proxies, and packet decoders in Python.',
      paragraphs: [
        'Justin Seitz and Tim Arnold demonstrate how small, focused Python scripts bridge gaps when commercial scanners cannot speak proprietary binary protocols.',
      ],
      keyTakeaways: [
        'Build modular TCP proxies to inspect and mutate custom protocols.',
        'Handle socket timeouts and binary struct unpacking cleanly.',
      ],
    },
    {
      id: 'bhp-2',
      number: 2,
      title: 'Web Recon, Extensions & Fuzzing',
      summary: 'Automating directory discovery, Burp extensions, and authenticated checks.',
      paragraphs: [
        'Custom Python tooling automates multi-step token refreshes and parses API responses far more accurately than generic brute-forcers.',
      ],
      keyTakeaways: [
        'Automate repetitive authorized recon tasks with respectful rate limits.',
        'Extend intercepting proxies for custom cryptographic request signing.',
      ],
    },
    {
      id: 'bhp-3',
      number: 3,
      title: 'Defensive Lessons from Offensive Tooling',
      summary: 'Understanding how scripts probe endpoints so defenders can spot automation.',
      paragraphs: [
        'Seeing how lightweight tools interact with Windows APIs, memory, and web endpoints equips blue teams to write sharper behavioral detections.',
      ],
      keyTakeaways: [
        'Detect anomalous script behavior by process lineage and API telemetry.',
        'Use automation responsibly within authorized testing scopes.',
      ],
    },
  ],

  'designing-secure-software': [
    {
      id: 'dss-1',
      number: 1,
      title: 'Security Foundations & Threat Modeling',
      summary: 'Asking what can go wrong before shipping a single line of production code.',
      paragraphs: [
        'Loren Kohnfelder translates security architecture into everyday software engineering habits: explicit trust boundaries, minimal privilege, and clear threat models.',
      ],
      keyTakeaways: [
        'Draw data-flow diagrams to identify every trust boundary.',
        'Design out vulnerability classes at the architecture stage.',
      ],
    },
    {
      id: 'dss-2',
      number: 2,
      title: 'Defensive Implementation & Crypto Hygiene',
      summary: 'Input validation, memory safety, authentication, and secret protection.',
      paragraphs: [
        'Relying on safe standard-library abstractions, strict error handling, and automated static checks prevents routine coding slips from turning into CVEs.',
      ],
      keyTakeaways: [
        'Treat all external inputs, headers, and config files as untrusted.',
        'Fail closed whenever authentication or validation encounters unexpected errors.',
      ],
    },
    {
      id: 'dss-3',
      number: 3,
      title: 'Security Testing, Code Review & Operations',
      summary: 'Integrating fuzzing, security reviews, and safe incident response.',
      paragraphs: [
        'Continuous security testing in CI/CD combined with thoughtful peer review keeps software resilient across years of feature iteration.',
      ],
      keyTakeaways: [
        'Include security edge cases in automated unit and integration suites.',
        'Prepare clear operational logging without exposing secrets.',
      ],
    },
  ],

  'hacking-kubernetes': [
    {
      id: 'hk8s-1',
      number: 1,
      title: 'Cluster Control Plane & API Exposure',
      summary: 'Threat-modeling etcd, kube-apiserver, and kubelet attack paths.',
      paragraphs: [
        'Andrew Martin and Michael Hausenblas trace how attackers pivot from an exposed pod or misconfigured dashboard toward cluster-admin control over etcd secrets.',
      ],
      keyTakeaways: [
        'Restrict kube-apiserver and etcd access strictly with mTLS and private networks.',
        'Enable Kubernetes audit logging for all control-plane mutations.',
      ],
    },
    {
      id: 'hk8s-2',
      number: 2,
      title: 'Pod Isolation, RBAC & Lateral Movement',
      summary: 'Eliminating privileged pods, host mounts, and overbroad service accounts.',
      paragraphs: [
        'Enforcing Pod Security Standards (Restricted), disabling automountServiceAccountToken where unneeded, and applying NetworkPolicies stops container breakouts.',
      ],
      keyTakeaways: [
        'Block privileged containers and hostPID/hostNetwork flags via admission policy.',
        'Scope RBAC roles tightly per namespace and verb.',
      ],
    },
    {
      id: 'hk8s-3',
      number: 3,
      title: 'Supply Chain, Secrets & Runtime Defense',
      summary: 'Admission controllers, image signing, and eBPF runtime visibility.',
      paragraphs: [
        'Combining signed container images with runtime syscall monitoring detects unexpected shells, crypto miners, and credential reads inside pods.',
      ],
      keyTakeaways: [
        'Verify image provenance at admission time.',
        'Use external secret stores or KMS encryption for cluster secrets.',
      ],
    },
  ],

  'attacking-network-protocols': [
    {
      id: 'anp-1',
      number: 1,
      title: 'Packet Capture & Binary Framing Analysis',
      summary: 'Dissecting undocumented TCP/UDP protocols from wire captures.',
      paragraphs: [
        'James Forshaw explains how to capture, replay, and reverse-engineer custom network protocols—identifying length prefixes, framing boundaries, endianness, and magic headers.',
      ],
      keyTakeaways: [
        'Inspect hex dumps systematically for length fields, strings, and checksums.',
        'Build custom Wireshark dissectors or proxy scripts to speed analysis.',
      ],
    },
    {
      id: 'anp-2',
      number: 2,
      title: 'Protocol State Machines & Auth Flaws',
      summary: 'Finding encryption downgrades, replay bugs, and unauthenticated commands.',
      paragraphs: [
        'Custom protocols frequently fail to bind authentication state to the connection or accept unencrypted fallback modes when handshakes error.',
      ],
      keyTakeaways: [
        'Send out-of-order messages to test protocol state enforcement.',
        'Verify encryption and integrity tags cover every message header and payload.',
      ],
    },
    {
      id: 'anp-3',
      number: 3,
      title: 'Fuzzing & Hardening Network Parsers',
      summary: 'Discovering integer overflows and parser crashes before attackers do.',
      paragraphs: [
        'Mutation and coverage-guided fuzzing uncover boundary bugs in length decoders and deserializers reliably.',
      ],
      keyTakeaways: [
        'Fuzz every network-facing binary parser with sanitizers enabled.',
        'Enforce strict bounds checks on all wire-supplied length fields.',
      ],
    },
  ],

  'threat-modeling-book': [
    {
      id: 'tm-1',
      number: 1,
      title: 'The Four-Question Framework',
      summary: 'What are we building? What can go wrong? What will we do? Did we do a good job?',
      paragraphs: [
        'Adam Shostack makes threat modeling accessible to every engineer with four clear questions and visual data-flow diagrams showing processes, data stores, external entities, and trust boundaries.',
      ],
      keyTakeaways: [
        'Diagram the system cleanly before brainstorming threats.',
        'Focus on trust boundaries where data crosses privilege levels.',
      ],
    },
    {
      id: 'tm-2',
      number: 2,
      title: 'STRIDE & Attack Trees',
      summary: 'Systematically spotting Spoofing, Tampering, Repudiation, Information Disclosure, DoS, and Elevation.',
      paragraphs: [
        'Applying STRIDE element-by-element across a diagram prevents blind spots and reveals concrete mitigations early in the sprint.',
      ],
      keyTakeaways: [
        'Use STRIDE as a structured checklist across each diagram flow and store.',
        'Link identified threats directly to backlog tickets.',
      ],
    },
    {
      id: 'tm-3',
      number: 3,
      title: 'Scaling Threat Modeling in Agile Teams',
      summary: 'Keeping models lightweight, living, and integrated into design docs.',
      paragraphs: [
        'Living threat models updated alongside RFCs and pull requests keep security aligned with rapid product iteration.',
      ],
      keyTakeaways: [
        'Run focused 30-minute threat modeling sessions for every major design change.',
        'Revisit models after incidents or major architectural shifts.',
      ],
    },
  ],

  'privacy-engineering': [
    {
      id: 'pe-1',
      number: 1,
      title: 'Translating Privacy Principles into Architecture',
      summary: 'Moving beyond legal prose to concrete schemas, retention TTLs, and access boundaries.',
      paragraphs: [
        'Michelle Finneran Dennedy, Jonathan Fox, and Thomas R. Finneran show engineers how to embed data minimization, purpose limitation, and consent enforcement directly into data models and APIs.',
      ],
      keyTakeaways: [
        'Collect only attributes strictly required for the stated user action.',
        'Enforce retention expirations automatically in storage schemas.',
      ],
    },
    {
      id: 'pe-2',
      number: 2,
      title: 'Privacy Threat Modeling & Data Flows',
      summary: 'Preventing accidental PII leaks in logs, analytics, and third-party SDKs.',
      paragraphs: [
        'Trace where personal attributes flow into telemetry, error trackers, and exports—redacting or pseudonymizing sensitive identifiers before persistence.',
      ],
      keyTakeaways: [
        'Scrub tokens, emails, and PII from application and error logs.',
        'Audit third-party scripts and APIs for unintended data sharing.',
      ],
    },
    {
      id: 'pe-3',
      number: 3,
      title: 'User Controls, Deletion & Verification',
      summary: 'Building reliable export, revocation, and cryptographic deletion workflows.',
      paragraphs: [
        'Providing clear, self-service visibility and clean deletion across primary databases and caches builds durable user trust.',
      ],
      keyTakeaways: [
        'Test account-deletion workflows end to end across replicas and caches.',
        'Communicate data practices in plain, transparent language.',
      ],
    },
  ],

  // === Upcoming 2027 Conference Proceedings & Monographs ===
  'advances-info-comp-sec-2027': [
    {
      id: 'aics-1',
      number: 1,
      title: 'Post-Quantum Cryptanalysis & Lattice Schemes',
      summary: 'Proceedings overview on emerging post-quantum hardness assumptions.',
      paragraphs: [
        'This upcoming proceedings volume edited by Toshiki Shibahara and Mehdi Tibouchi gathers peer-reviewed research on lattice-based signature efficiency, side-channel resistance, and hybrid key exchange transitions.',
      ],
      keyTakeaways: [
        'Track NIST-standardized ML-KEM and ML-DSA migration benchmarks.',
        'Evaluate side-channel countermeasures in embedded post-quantum implementations.',
      ],
    },
    {
      id: 'aics-2',
      number: 2,
      title: 'Systems & Protocol Verification',
      summary: 'Formal proofs for distributed consensus and hardware enclaves.',
      paragraphs: [
        'Papers examine formal verification of cryptographic handshakes, memory-isolation guarantees, and hardware root-of-trust attestation.',
      ],
      keyTakeaways: [
        'Formal verification eliminates subtle protocol state-machine errors.',
        'Hardware attestation must protect against rollback and microarchitectural leaks.',
      ],
    },
  ],

  'esorics-2026-2027': [
    {
      id: 'esorics-1',
      number: 1,
      title: 'Formal Verification & Protocol Security',
      summary: 'Symposium highlights on symbolic verification and zero-knowledge privacy.',
      paragraphs: [
        'ESORICS 2026 proceedings cover automated verification of real-world authentication protocols, privacy-preserving computation, and secure enclaves.',
      ],
      keyTakeaways: [
        'Symbolic protocol analyzers expose edge-case flaws missed by manual proofs.',
        'Zero-knowledge proofs increasingly anchor privacy-preserving compliance.',
      ],
    },
    {
      id: 'esorics-2',
      number: 2,
      title: 'Software & Network Defense',
      summary: 'Program analysis, fuzzing, and resilient cloud isolation.',
      paragraphs: [
        'Research tracks explore scalable binary vulnerability discovery, supply-chain attestation, and fine-grained kernel sandboxing.',
      ],
      keyTakeaways: [
        'Combine static taint tracking with directed fuzzing for deep bug finding.',
        'Harden kernel boundaries for multi-tenant cloud workloads.',
      ],
    },
  ],

  'cyber-cryptology-ml-2027': [
    {
      id: 'cscml-1',
      number: 1,
      title: 'Adversarial Machine Learning & Model Robustness',
      summary: 'Studying evasion, poisoning, and privacy leakage in ML pipelines.',
      paragraphs: [
        'Papers investigate membership-inference defenses, training-data sanitization, and certified robustness bounds for production classifiers.',
      ],
      keyTakeaways: [
        'Audit training pipelines against poisoning and untrusted dataset manipulation.',
        'Apply differential privacy where models memorize sensitive records.',
      ],
    },
    {
      id: 'cscml-2',
      number: 2,
      title: 'Distributed Security & Modern Cryptology',
      summary: 'Byzantine-resilient protocols and threshold cryptography.',
      paragraphs: [
        'Bridging distributed systems and cryptology yields threshold signing and verifiable multi-party computation resilient to partial node compromise.',
      ],
      keyTakeaways: [
        'Threshold cryptography removes single-point key compromise.',
        'Design distributed protocols assuming active Byzantine adversaries.',
      ],
    },
  ],

  'frontiers-cyber-security-2027': [
    {
      id: 'fcs-1',
      number: 1,
      title: 'Distributed Trust & Federated Learning Security',
      summary: 'Monograph overview on decentralized authentication and privacy-preserving analytics.',
      paragraphs: [
        'Authored by Jiguo Yu and Yanli Chen, this monograph explores verifiable federated learning, lightweight IoT authentication, and dynamic zero-trust access control.',
      ],
      keyTakeaways: [
        'Verify gradient updates in federated learning against poisoning attacks.',
        'Use lightweight authenticated cryptography for constrained edge sensors.',
      ],
    },
    {
      id: 'fcs-2',
      number: 2,
      title: 'Automated Defense & Cloud Resilience',
      summary: 'Continuous posture verification across multi-cloud topologies.',
      paragraphs: [
        'Examines policy-as-code enforcement and autonomous containment workflows across hybrid cloud-edge deployments.',
      ],
      keyTakeaways: [
        'Encode network and IAM invariants as testable policy-as-code.',
        'Pair automated containment with strict safety guardrails.',
      ],
    },
  ],

  'ai-cyber-conference-2027': [
    {
      id: 'aicc-1',
      number: 1,
      title: 'LLM Security Guardrails & Prompt Injection Defense',
      summary: 'Isolating untrusted context from privileged tool execution.',
      paragraphs: [
        'Conference proceedings examine indirect prompt injection, privilege separation for AI agents, and cryptographic provenance for tool invocations.',
      ],
      keyTakeaways: [
        'Never grant untrusted document context direct authority over privileged tools.',
        'Sanitize rendered Markdown and external links generated from untrusted inputs.',
      ],
    },
    {
      id: 'aicc-2',
      number: 2,
      title: 'AI-Assisted Threat Hunting & SOC Automation',
      summary: 'Accelerating log synthesis while keeping human oversight in the loop.',
      paragraphs: [
        'Evaluates LLM summarization accuracy on raw SIEM timelines, hallucination guardrails, and reproducible investigation playbooks.',
      ],
      keyTakeaways: [
        'Anchor AI incident summaries strictly to verified log citations.',
        'Require human approval before executing destructive containment actions.',
      ],
    },
  ],
};
