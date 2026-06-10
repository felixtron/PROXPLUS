# PROXPLUS
## Plataforma SaaS de Mensajería Omnicanal

**Dominio:** `prox.prosuite.pro`
**Repositorio:** `github.com/felixtron/PROXPLUS`

---

## Stack

| Capa | Tecnología |
|------|------------|
| Backend | NestJS 11 + TypeScript 5 |
| ORM | Prisma 6 + PostgreSQL 16 + pgvector |
| Queue | BullMQ + Redis 7 |
| Storage | MinIO (S3-compatible) |
| AI | OpenAI API (GPT-4o, embeddings) |
| WhatsApp | Evolution API v2 (inbound) + Zernio (broadcasts) |
| Email | Resend |
| Social | Zernio (Meta, LinkedIn, TikTok) |
| Web Chat | Socket.io |
| Deploy | Docker + Docker Compose + GitHub Actions |

---

## Estructura

```
PROXPLUS/
├── PROXPLUS_PLAN.md          # Este documento
├── docker-compose.yml        # Infraestructura base
├── docker-compose.prod.yml   # Producción (VPS-2)
├── .env.example              # Variables de entorno
├── .github/
│   └── workflows/
│       └── deploy.yml        # CI/CD
├── apps/
│   ├── api/                  # NestJS API
│   └── dashboard/            # Next.js Dashboard (Phase 4)
├── packages/
│   └── prisma/               # Schema + Client
├── docs/
│   ├── api/                  # OpenAPI docs
│   └── architecture/         # ADRs
└── scripts/
    ├── dev.sh                # Local dev
    └── deploy.sh             # Manual deploy
```

---

## Inicio Rápido (Local)

```bash
# 1. Clonar
git clone https://github.com/felixtron/PROXPLUS.git
cd PROXPLUS

# 2. Configurar
npm install
cp .env.example .env.local
npm run db:up        # Levantar PostgreSQL + Redis + MinIO
npm run db:migrate   # Prisma migrations
npm run db:seed      # Datos de prueba

# 3. Desarrollar
npm run dev          # API en localhost:3000
npm run dev:dashboard # Dashboard en localhost:3001

# 4. Tests
npm run test         # Unit
npm run test:integration  # Integration
```

---

## Deploy (VPS-2)

```bash
# Producción
ssh panel-prosuite-2
cd /opt/stacks/proxplus
docker compose pull && docker compose up -d
```

---

## Documentación

- **Plan Técnico:** `PROXPLUS_PLAN.md`
- **API Docs:** `https://prox.prosuite.pro/api/docs` (Swagger)
- **Infraestructura:** ProBrain Vault → `Projects/PROXPLUS`

---

## Equipo

- **Arquitecto:** Felix (Prosuite)
- **Backend:** Dev team
- **DevOps:** Panel-prosuite-2 (VPS-2)

---

*Status: Phase 1 — Core Platform (En desarrollo)*
