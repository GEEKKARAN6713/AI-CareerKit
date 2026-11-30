# ADR 001: Initial Architecture for AI-CareerKit

**Status:** Accepted  
**Date:** 2026-11-30  
**Deciders:** Karan Kamble  
**Technical Story:** Portfolio project demonstrating production-grade full-stack engineering

## Context

Building AI-CareerKit as a portfolio pillar to demonstrate mastery across all 8 core software engineering subjects for 2027 entry-level SWE roles. The application is an AI-powered career development platform with resume builder, portfolio generator, LinkedIn optimizer, and career suggestions.

### Requirements
- Full-stack TypeScript application with modern React patterns
- PostgreSQL database with type-safe ORM
- Authentication with JWT sessions
- AI integration (Anthropic Claude API)
- PDF generation for resumes
- Public portfolio pages
- Deployed to production (Vercel + Neon)
- Production-grade CI/CD, testing, observability, security

### Constraints
- Single developer (portfolio project)
- Free-tier hosting preferred
- Must be maintainable and demonstrable
- Should showcase architectural decision-making

## Decision

### Technology Stack

| Layer | Technology | Rationale |
|-------|------------|-----------|
| **Framework** | Next.js 15 (App Router) | React 19, Server Components, streaming, best DX for full-stack |
| **Language** | TypeScript 5+ | Type safety across stack, Prisma integration |
| **Database** | PostgreSQL 16 (Neon) | Production-grade, serverless, branching |
| **ORM** | Prisma 5+ | Type-safe database access, migrations, studio |
| **Auth** | NextAuth v5 (Auth.js) | Secure, flexible, JWT sessions, middleware protection |
| **Styling** | Tailwind CSS + shadcn/ui | Utility-first, accessible components, dark mode |
| **AI** | Anthropic Claude API (Sonnet 4.5) | Streaming, structured outputs, token tracking |
| **Forms** | React Hook Form + Zod | Type-safe validation, great DX |
| **PDF** | @react-pdf/renderer | React-based PDF generation |
| **Testing** | Vitest (unit) + Playwright (E2E) | Fast, modern, parallel execution |
| **CI/CD** | GitHub Actions | Native integration, free for public repos |
| **Deploy** | Vercel (frontend) + Neon (DB) | Zero-config, preview deployments, serverless |
| **Observability** | OpenTelemetry + Sentry | Distributed tracing, error tracking |

### Architecture Patterns

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                      │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     NEXT.JS APP ROUTER                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────────────┐  │
│  │  (auth)     │  │  dashboard  │  │  p/[slug] (public)  │  │
│  │  Routes     │  │  (protected)│  │  Portfolio Pages    │  │
│  └─────────────┘  └─────────────┘  └─────────────────────┘  │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │                    API ROUTES                            │ │
│  │  /api/auth/*  /api/ai/*  /api/pdf/*  /api/resumes/*     │ │
│  └─────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
       ┌────────────┐ ┌────────────┐ ┌────────────┐
       │ PostgreSQL │ │  Anthropic │ │   Redis    │
       │  (Neon)    │ │   Claude   │ │  (Upstash) │
       └────────────┘ └────────────┘ └────────────┘
```

### Key Architectural Decisions

1. **Next.js App Router over Pages Router**
   - Server Components by default reduce client bundle
   - Streaming SSR improves perceived performance
   - Built-in route handlers replace separate API server
   - Middleware for auth protection at edge

2. **Prisma ORM over raw SQL or Drizzle**
   - End-to-end type safety (DB → API → UI)
   - Migration system with rollback capability
   - Prisma Studio for database inspection
   - Good balance of abstraction and control

3. **NextAuth v5 with JWT sessions**
   - Stateless, scalable auth
   - Middleware protects all dashboard routes
   - bcrypt password hashing (12 rounds)
   - Session refresh rotation for security

4. **Server-side AI calls only**
   - API key never exposed to client
   - Token usage tracked per user
   - Streaming responses for better UX
   - Rate limiting at API route level

5. **Zod validation on both client and server**
   - Shared schemas prevent drift
   - Type inference from schemas
   - Runtime validation at API boundaries

6. **Docker multi-stage build for production**
   - Standalone output for minimal image
   - Non-root user, dumb-init for signals
   - Health checks for orchestration
   - SBOM generation for supply chain security

## Consequences

### Positive
- **Demonstrates modern full-stack patterns** — App Router, Server Components, Server Actions
- **Type-safe end-to-end** — Database → API → UI with single source of truth
- **Production deployment** — Real users, real costs, real observability
- **Scalable auth** — JWT sessions work horizontally without sticky sessions
- **AI integration showcase** — Streaming, token tracking, cost controls
- **Testing strategy** — Unit + Integration + E2E with CI gates

### Negative / Risks
- **Vendor lock-in** — Vercel/Neon specific features (mitigated by standard Next.js)
- **Single-region database** — Neon free tier is single region (acceptable for portfolio)
- **No background job queue yet** — PDF generation blocks request (planned: BullMQ + Redis)
- **Learning curve** — App Router paradigms differ from traditional SPA

### Follow-up ADRs Needed
- ADR 002: Background Job Architecture (BullMQ + Redis)
- ADR 003: Caching Strategy (Redis + Next.js cache tags)
- ADR 004: Observability Implementation (OpenTelemetry + Sentry)
- ADR 005: Security Hardening (CSP, Rate Limiting, OWASP)
- ADR 006: Database Optimization (Indexes, Connection Pooling, Read Replicas)
- ADR 007: API Governance (OpenAPI, Versioning, Contract Testing)
- ADR 008: DSA Showcase Implementation (ATS Scoring Algorithm)

## Metrics to Track
- **Build time:** < 3 minutes
- **Test execution:** < 5 minutes (unit), < 10 minutes (E2E)
- **Deployment time:** < 5 minutes
- **Cold start latency:** < 2 seconds (Vercel)
- **API p99 latency:** < 500ms
- **AI generation latency:** < 10 seconds (streaming first token < 1s)
- **Test coverage:** ≥ 80% lines, ≥ 70% branches
- **Security scan:** 0 critical/high vulnerabilities

## References
- [Next.js App Router Documentation](https://nextjs.org/docs/app)
- [Prisma Best Practices](https://www.prisma.io/docs/guides/performance-and-optimization)
- [NextAuth v5 Migration Guide](https://authjs.dev/getting-started/migrating-to-v5)
- [Anthropic API Best Practices](https://docs.anthropic.com/claude/docs/best-practices)
- [OWASP Top 10 2021](https://owasp.org/www-project-top-ten/)

---

*This ADR establishes the baseline architecture. Subsequent ADRs will document evolutionary decisions as the project matures toward 2027 portfolio standards.*