# PROXPLUS — Plan Técnico de Implementación
## Arquitectura Híbrida de Canales | v3.1 | 2026-06-09

---

## 1. Infrastructure Summary

### VPS-2 (panel-prosuite-2) — Target de despliegue

| Recurso | Total | Usado | Disponible | Nota |
|---------|-------|-------|------------|------|
| vCPU | 6 | ~3.5 (Kinox, PROL, PROC, PROM, Hermes) | ~2.5 | Reservar 2 para PROXPLUS |
| RAM | 11 GB | ~4.7 GB (43%) | ~6.3 GB | Límite PROXPLUS: 3 GB total |
| Disco | 197 GB | ~71 GB (38%) | ~126 GB | Suficiente para DB + MinIO |
| Traefik | v3.6 | Activo | — | Ingress principal |
| WireGuard | 10.10.0.2/24 | — | — | Comunicación con master |

### Servicios coexistiendo en VPS-2

| Stack | RAM | CPU | Estado |
|-------|-----|-----|--------|
| Kinox (web + api + landing + postgres + mongodb) | ~1.5 GB | 1.5 | ✅ Activo |
| PROL (web + db-1) | ~1 GB | 0.5 | ✅ Activo |
| PROC (nocobase + postgres + quote-renderer) | ~1 GB | 0.5 | ✅ Activo |
| PROM (app) | ~512 MB | 0.5 | ✅ Activo |
| Hermes (gateway + dashboard + cloudflared + syncthing) | ~512 MB | 0.5 | ✅ Activo |
| Observability (beszel-agent + dozzle-agent) | ~256 MB | 0.2 | ✅ Activo |
| Traefik | ~256 MB | 0.2 | ✅ Activo |
| **TOTAL** | **~5.3 GB** | **~3.9** | — |
| **PROXPLUS (presupuesto)** | **3 GB** | **2.0** | — |

---

## 2. Architecture Validation

| Componente PROXPLUS | Infra existente | ¿Match? | Gap | Resolución |
|---------------------|-----------------|---------|-----|------------|
| NestJS 11 API | Node.js 22 (inferido) | 🟡 | Team no domina NestJS | Spike + training / fallback a Next.js API routes |
| Prisma 6 ORM | Prisma usado en PROL, Kinox, PROB | ✅ | — | Reusar conocimiento |
| PostgreSQL 16 | pgvector/pg16 en PROL, PROC | ✅ | PROXPLUS necesita instancia dedicada | Nueva: `proxplus-db` en VPS-2 |
| pgvector | PROL y PROC lo usan | ✅ | — | Habilitar extensión en proxplus-db |
| Redis 7 | dokploy-redis (master), evolution-redis (master) | ❌ | No hay Redis en VPS-2 | Nueva: `proxplus-redis` en VPS-2 |
| MinIO | No existe en ecosistema | ❌ | Necesitamos S3 para media | Nueva: `proxplus-minio` en VPS-2 |
| Traefik | v3.6 en VPS-2 | ✅ | — | Labels Traefik estándar |
| Docker Compose | Directiva 2026-06-02 | ✅ | — | `/opt/stacks/proxplus/` |
| Evolution API v2 | VPS-1 (master) | ⚠️ | Cross-VPS communication | HTTPS público (`ev.prosuite.pro`) o WireGuard |
| Zernio API | SaaS externo | ✅ | — | HTTPS API key |
| Resend | SaaS externo | ✅ | — | HTTPS API key |
| OpenAI API | PROM ya lo usa | ✅ | — | API key compartida o separada |

---

## 3. Gap Analysis

| # | Gap | Severidad | Mitigación |
|---|-----|-----------|------------|
| 1 | **No Redis en VPS-2** | 🔴 Crítico | Crear `proxplus-redis` dedicado (256 MB) |
| 2 | **No MinIO en ecosistema** | 🟡 Medio | Crear `proxplus-minio` (512 MB) |
| 3 | **Evolution API en VPS-1, PROXPLUS en VPS-2** | 🟡 Medio | Webhooks via HTTPS público (no WireGuard) |
| 4 | **Team no domina NestJS** | 🟡 Medio | Spike 1 semana; fallback documentado a Next.js API routes |
| 5 | **PROX legacy eliminado** | 🟢 Bajo | Dominio `prox.prosuite.pro` disponible. Sin conflicto. |

---

## 4. Technology Stack Matrix

| Componente | Tecnología | Versión | Justificación | Deploy |
|------------|------------|---------|---------------|--------|
| **Runtime** | Node.js | 22.5+ LTS | Consistente con Prosuite | `proxplus-api` |
| **Framework** | NestJS | 11.x | Modular, workers, testeable | `proxplus-api` |
| **Fallback** | Next.js 15 | 15.5+ | Si NestJS falla en spike | `proxplus-api` (fallback) |
| **Lenguaje** | TypeScript | 5.5+ | Stack uniforme | — |
| **ORM** | Prisma | 6.x | Team ya lo usa; pgvector support | `proxplus-api` |
| **DB** | PostgreSQL | 16-alpine | Consistente; pgvector nativo | `proxplus-db` |
| **Extension** | pgvector | latest | RAG embeddings | `proxplus-db` |
| **Cache/Queue** | Redis | 7-alpine | BullMQ + sessions | `proxplus-redis` |
| **Queue Engine** | BullMQ | 5.x | Colas, retries, rate limiting | `proxplus-api` + `proxplus-worker` |
| **Storage** | MinIO | latest | S3-compatible, self-hosted | `proxplus-minio` |
| **AI LLM** | OpenAI API | GPT-4o | Usado en Prosuite/PROM | SaaS externo |
| **Embeddings** | text-embedding-3-small | — | 1536 dims, costo bajo | SaaS externo |
| **Email** | Resend | latest | Simple, warm-up nativo | SaaS externo |
| **WhatsApp Inbound** | Evolution API v2 | latest | Ya desplegado | VPS-1 (master) |
| **WhatsApp Broadcast** | Zernio | API v1 | Anti-ban nativo | SaaS externo |
| **Meta/Social** | Zernio | API v1 | 14 plataformas | SaaS externo |
| **Web Chat** | Socket.io | 4.x | WebSocket bidireccional | `proxplus-api` |
| **Auth** | API Key + JWT | — | API key para integraciones; JWT para dashboard | `proxplus-api` |
| **Docs** | Swagger/OpenAPI | — | NestJS genera automáticamente | `proxplus-api` |
| **Testing** | Jest | 29.x | Unit + integration | Dev local |
| **E2E** | Playwright | 1.x | Dashboard flows | Dev local |
| **Load** | k6 | v0.52 | Rate limit testing | Dev local |
| **Ingress** | Traefik | v3.6 | Ya en VPS-2 | VPS-2 |
| **SSL** | Let's Encrypt | — | Via Traefik labels | Automático |
| **Observability** | JSON logging | — | Consistente con directiva | Todos los contenedores |

---

## 5. Development Phases

### Phase 1: Core Platform (Semanas 1-4)

| Semana | Tarea | Deliverable |
|--------|-------|-------------|
| 1 | Init NestJS monorepo; Prisma schema; Docker Compose | Repo con API corriendo localmente |
| 2 | Tenant CRUD + API Key auth; Subdomain routing | `POST /tenants`, `GET /api-keys` funcionando |
| 3 | Contact CRUD + import CSV; PostgreSQL + pgvector | Prisma schema deployed; migrations |
| 4 | Healthcheck + Swagger; Deploy a VPS-2 (Phase 1) | `https://prox.prosuite.pro/health` → 200 OK |

**Riesgo:** NestJS spike. Si falla, fallback a Next.js API routes (mismo repo, `/app/api/v1/`).

### Phase 2: Inbound Engine (Semanas 5-8)

| Semana | Tarea | Deliverable |
|--------|-------|-------------|
| 5 | Evolution API webhook endpoint; InboundMessage schema | Recibir mensaje de WhatsApp → DB |
| 6 | RAG pipeline: Context upload, chunking, embedding | Upload PDF → chunks → pgvector |
| 7 | AI Agent v1: Intent classification, response generation | Contacto envía mensaje → AI responde en 5s |
| 8 | Inbox UI (human + AI); Escalation | Dashboard con conversaciones |

**Riesgo:** Latencia AI. Mitigación: BullMQ queue, timeout 10s, fallback human.

### Phase 3: Outbound Engine (Semanas 9-12)

| Semana | Tarea | Deliverable |
|--------|-------|-------------|
| 9 | Zernio integration: OAuth, accounts, posts | Publicar a Facebook via Zernio |
| 10 | Campaign Engine: Create, schedule, launch | Campaña multicanal (WhatsApp + Email) |
| 11 | Resend integration: Email campaigns, templates | Email con React Email templates |
| 12 | Warm-up system: Limits, jitter, throttling | Dashboard con métricas de warm-up |

**Riesgo:** Zernio rate limits. Mitigación: BullMQ + backoff.

### Phase 4: Dashboard + Scale (Semanas 13-16)

| Semana | Tarea | Deliverable |
|--------|-------|-------------|
| 13 | Super Admin dashboard | Tenant list, feature flags, billing |
| 14 | Stripe Connect integration | Checkout → tenant activation |
| 15 | Analytics + Web Chat widget | Charts, embed JS widget |
| 16 | MCP Server, optimization | AI agent integration, performance |

---

## 6. Milestones

| ID | Nombre | Phase | Criterio | Validación |
|----|--------|-------|----------|------------|
| M1 | **API Health** | 1 | `GET /health` responde 200 en VPS-2 | `curl https://prox.prosuite.pro/health` |
| M2 | **Tenant Creation** | 1 | Crear tenant crea DB schema + API key | Test script + verificación DB |
| M3 | **Inbound WhatsApp** | 2 | Webhook de Evolution → DB + AI response | Enviar mensaje de test, medir latencia |
| M4 | **RAG Live** | 2 | Upload PDF → AI responde con contexto | Test conversation con knowledge base |
| M5 | **Zernio Post** | 3 | Publicar a Facebook/Instagram via Zernio | Verificar en plataforma social |
| M6 | **Campaign Launch** | 3 | Campaña de 100 contactos, multicanal | Monitor BullMQ, verificar entregas |
| M7 | **Email Delivered** | 3 | Resend envía email con template | Verificar inbox, webhook Resend |
| M8 | **Stripe Active** | 4 | Checkout → tenant activo | Test payment, verificar tenant status |
| M9 | **Dashboard Live** | 4 | Client dashboard con inbox + analytics | Login, navegación, datos reales |
| M10 | **PROXPLUS v1.0** | 4 | Todas las fases deployadas, tests pasando | Checklist de release |

---

## 7. Testing Strategy

| Tipo | Herramienta | Scope | Frecuencia | Owner |
|------|-------------|-------|------------|-------|
| **Unit** | Jest + Supertest | Services, adapters, guards, tools | Cada PR | Dev |
| **Integration** | Jest + Prisma | DB queries, API endpoints, webhooks | Cada PR | Dev |
| **E2E** | Playwright | Dashboard flows, onboarding, campaign wizard | Pre-release | QA |
| **Load** | k6 | API rate limits (100 req/s), webhook throughput | Semanal | DevOps |
| **Security** | OWASP ZAP + custom | Auth, RLS, injection, secret leakage | Mensual | Security |
| **Channel** | Manual + Zernio test mode | WhatsApp, Meta, Email, Web Chat | Por release | QA |
| **Warm-up** | k6 + custom | Simular envíos masivos, verificar throttling | Por release | QA |
| **Contract** | Pact | API versioning entre frontend y backend | Cada PR | Dev |

### Test Data Strategy

| Dataset | Fuente | Uso |
|---------|--------|-----|
| Fixtures | Seeders Prisma | Unit tests, CI |
| Mock contacts | Faker.js | Load tests, development |
| Real test numbers | Sandbox Evolution | Channel testing (números internos) |
| Zernio test mode | Zernio API | Social post testing (no public) |
| Resend test mode | Resend API | Email testing (no deliver) |

---

## 8. Deployment Plan

### Phase 1 Deploy (VPS-2)

```bash
# 1. Crear directorio
ssh panel-prosuite-2 "mkdir -p /opt/stacks/proxplus"

# 2. Clonar repo (o copiar desde local)
ssh panel-prosuite-2 "cd /opt/stacks/proxplus && git clone https://github.com/felixtron/PROXPLUS.git ."

# 3. Configurar .env
ssh panel-prosuite-2 "cd /opt/stacks/proxplus && cp .env.example .env.production && nano .env.production"

# 4. Levantar stack
ssh panel-prosuite-2 "cd /opt/stacks/proxplus && docker compose up -d"

# 5. Verificar
ssh panel-prosuite-2 "docker ps | grep proxplus"
ssh panel-prosuite-2 "curl -s http://localhost:3000/health | jq"
```

### DNS

| Dominio | Target | Nota |
|---------|--------|------|
| `prox.prosuite.pro` | VPS-2 (Traefik) | API + Super Admin |
| `*.prosuite.pro` | VPS-2 (Traefik) | Tenant subdomains (wildcard) |
| `api.prosuite.pro` | VPS-2 (Traefik) | Alias opcional para API |

### Coexistencia (no romper existentes)

- `proxplus` network: bridge (interno)
- `dokploy-network`: external (Traefik)
- No mapear puertos al host (solo via Traefik)
- Resource limits: 3 GB total para todos los contenedores PROXPLUS

---

## 9. Risk Register

| Riesgo | Probabilidad | Impacto | Mitigación |
|--------|-------------|---------|------------|
| Team no adopta NestJS | Media | Alto | Spike 1 semana; fallback a Next.js documentado |
| Evolution API v2 breaking change | Media | Alto | Adapter pattern; monitorear changelog |
| Zernio rate limit / outage | Media | Medio | Queue + retry; fallback manual |
| Resend deliverability issues | Baja | Medio | Domain warm-up; monitor bounce rate |
| pgvector performance | Baja | Medio | Índice HNSW; limitar top-k a 5; monitor queries |
| VPS-2 RAM saturation | Baja | Alto | Limits de recursos en compose; Beszel alertas |
| Secrets leakage | Baja | Crítico | `.env` + gitignore; gitleaks pre-commit; rotación trimestral |
| Cross-tenant data leakage | Baja | Crítico | RLS en PostgreSQL; tests de integración forzados |
| WhatsApp line ban | Media | Alto | Warm-up estricto; Zernio para bulk; monitor métricas |
| Campaign abuse (spam) | Media | Medio | Rate limits; opt-out automático; audit logs |

---

## 10. Docker Compose (Phase 1)

```yaml
# /opt/stacks/proxplus/docker-compose.yml
services:
  proxplus-api:
    image: ghcr.io/prosuite/proxplus-api:${TAG:-latest}
    container_name: proxplus-api
    restart: unless-stopped
    mem_limit: 1g
    cpus: 1.0
    env_file: .env.production
    environment:
      - NODE_ENV=production
    networks:
      - dokploy-network
      - proxplus-internal
    healthcheck:
      test: ["CMD", "wget", "-qO-", "http://localhost:3000/health"]
      interval: 30s
      timeout: 5s
      retries: 3
      start_period: 40s
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.proxplus.rule=Host(`prox.prosuite.pro`) || HostRegexp(`{subdomain:[a-z0-9-]+}.prosuite.pro`)"
      - "traefik.http.routers.proxplus.entrypoints=websecure"
      - "traefik.http.routers.proxplus.tls.certresolver=letsencrypt"
      - "traefik.http.services.proxplus.loadbalancer.server.port=3000"
      - "traefik.docker.network=dokploy-network"

  proxplus-worker:
    image: ghcr.io/prosuite/proxplus-api:${TAG:-latest}
    container_name: proxplus-worker
    command: node dist/main-worker.js
    restart: unless-stopped
    mem_limit: 512m
    cpus: 0.5
    env_file: .env.production
    networks:
      - proxplus-internal
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"

  proxplus-db:
    image: pgvector/pgvector:pg16
    container_name: proxplus-db
    restart: unless-stopped
    mem_limit: 512m
    cpus: 0.5
    environment:
      POSTGRES_DB: proxplus
      POSTGRES_USER: proxplus
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - proxplus_pgdata:/var/lib/postgresql/data
    networks:
      - proxplus-internal
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U proxplus"]
      interval: 10s
      timeout: 5s
      retries: 5

  proxplus-redis:
    image: redis:7-alpine
    container_name: proxplus-redis
    restart: unless-stopped
    mem_limit: 256m
    cpus: 0.25
    volumes:
      - proxplus_redisdata:/data
    networks:
      - proxplus-internal
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 3s
      retries: 5

  proxplus-minio:
    image: minio/minio:latest
    container_name: proxplus-minio
    restart: unless-stopped
    mem_limit: 512m
    cpus: 0.5
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: ${MINIO_ROOT_USER}
      MINIO_ROOT_PASSWORD: ${MINIO_ROOT_PASSWORD}
    volumes:
      - proxplus_miniodata:/data
    networks:
      - proxplus-internal
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.proxplus-minio.rule=Host(`minio.prosuite.pro`)"
      - "traefik.http.routers.proxplus-minio.entrypoints=websecure"
      - "traefik.http.routers.proxplus-minio.tls.certresolver=letsencrypt"
      - "traefik.http.services.proxplus-minio.loadbalancer.server.port=9001"

volumes:
  proxplus_pgdata:
  proxplus_redisdata:
  proxplus_miniodata:

networks:
  dokploy-network:
    external: true
  proxplus-internal:
    driver: bridge
```

---

## 11. CI/CD Pipeline

```yaml
# .github/workflows/deploy.yml
name: Deploy PROXPLUS

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm run test
      - run: npm run test:integration

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build and push
        run: |
          docker build -t ghcr.io/prosuite/proxplus-api:${{ github.sha }} .
          docker push ghcr.io/prosuite/proxplus-api:${{ github.sha }}
          docker tag ghcr.io/prosuite/proxplus-api:${{ github.sha }} ghcr.io/prosuite/proxplus-api:latest
          docker push ghcr.io/prosuite/proxplus-api:latest

  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to VPS-2
        run: |
          ssh panel-prosuite-2 "cd /opt/stacks/proxplus && docker compose pull && docker compose up -d"
```

---

## 12. Presupuesto de Recursos (PROXPLUS)

| Contenedor | RAM | CPU | Disco | Nota |
|------------|-----|-----|-------|------|
| proxplus-api | 1 GB | 1.0 | — | API principal |
| proxplus-worker | 512 MB | 0.5 | — | BullMQ workers |
| proxplus-db | 512 MB | 0.5 | 20 GB | PostgreSQL + pgvector |
| proxplus-redis | 256 MB | 0.25 | — | Cache + queue |
| proxplus-minio | 512 MB | 0.5 | 50 GB | Media storage |
| **TOTAL** | **2.8 GB** | **2.75** | **70 GB** | Dentro del presupuesto de 3 GB |

---

*Plan generado: 2026-06-09*
*Arquitectura: Híbrida (Evolution + Zernio + Resend)*
*Infraestructura validada contra ProBrain Vault*
