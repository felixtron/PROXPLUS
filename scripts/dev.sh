#!/bin/bash
# PROXPLUS — Development Helper Script
# Usage: ./scripts/dev.sh [command]

set -e

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Config
COMPOSE_FILE="docker-compose.yml"
API_DIR="apps/api"
DASHBOARD_DIR="apps/dashboard"

function header() {
    echo -e "${GREEN}=== $1 ===${NC}"
}

function warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

function error() {
    echo -e "${RED}❌ $1${NC}"
    exit 1
}

# ==========================================
# Commands
# ==========================================

function cmd_install() {
    header "Installing dependencies"
    cd "$API_DIR" && npm install
    cd "../.."
    if [ -d "$DASHBOARD_DIR" ]; then
        cd "$DASHBOARD_DIR" && npm install
        cd "../.."
    fi
    echo -e "${GREEN}✅ Dependencies installed${NC}"
}

function cmd_db_up() {
    header "Starting infrastructure (PostgreSQL, Redis, MinIO)"
    docker compose -f "$COMPOSE_FILE" up -d db redis minio
    echo -e "${GREEN}✅ Infrastructure running${NC}"
    echo "PostgreSQL: localhost:5432"
    echo "Redis: localhost:6379"
    echo "MinIO: localhost:9000 (console: localhost:9001)"
}

function cmd_db_migrate() {
    header "Running Prisma migrations"
    cd "$API_DIR" && npx prisma migrate dev
    cd "../.."
    echo -e "${GREEN}✅ Migrations applied${NC}"
}

function cmd_db_seed() {
    header "Seeding database"
    cd "$API_DIR" && npx prisma db seed
    cd "../.."
    echo -e "${GREEN}✅ Database seeded${NC}"
}

function cmd_db_reset() {
    warning "This will reset the database"
    read -p "Are you sure? (y/N) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        cd "$API_DIR" && npx prisma migrate reset --force
        cd "../.."
        echo -e "${GREEN}✅ Database reset${NC}"
    fi
}

function cmd_dev() {
    header "Starting development servers"
    cmd_db_up
    
    # Start API in background
    cd "$API_DIR" && npm run start:dev &
    API_PID=$!
    cd "../.."
    
    echo -e "${GREEN}✅ API running at http://localhost:3000${NC}"
    
    # Start dashboard if exists
    if [ -d "$DASHBOARD_DIR" ]; then
        cd "$DASHBOARD_DIR" && npm run dev &
        DASH_PID=$!
        cd "../.."
        echo -e "${GREEN}✅ Dashboard running at http://localhost:3001${NC}"
    fi
    
    echo "Press Ctrl+C to stop"
    wait $API_PID
}

function cmd_test() {
    header "Running tests"
    cd "$API_DIR" && npm run test
    cd "../.."
    echo -e "${GREEN}✅ Tests passed${NC}"
}

function cmd_test_integration() {
    header "Running integration tests"
    cmd_db_up
    cd "$API_DIR" && npm run test:integration
    cd "../.."
    echo -e "${GREEN}✅ Integration tests passed${NC}"
}

function cmd_lint() {
    header "Running linter"
    cd "$API_DIR" && npm run lint
    cd "../.."
    echo -e "${GREEN}✅ Linting passed${NC}"
}

function cmd_build() {
    header "Building production image"
    docker build -t proxplus-api:latest -f "$API_DIR/Dockerfile" .
    echo -e "${GREEN}✅ Image built${NC}"
}

function cmd_logs() {
    header "Showing logs"
    docker compose -f "$COMPOSE_FILE" logs -f
}

function cmd_down() {
    header "Stopping all services"
    docker compose -f "$COMPOSE_FILE" down
    echo -e "${GREEN}✅ Services stopped${NC}"
}

function cmd_help() {
    echo "PROXPLUS Development Script"
    echo ""
    echo "Usage: ./scripts/dev.sh [command]"
    echo ""
    echo "Commands:"
    echo "  install          Install dependencies"
    echo "  db:up            Start PostgreSQL, Redis, MinIO"
    echo "  db:migrate       Run Prisma migrations"
    echo "  db:seed          Seed database with test data"
    echo "  db:reset         Reset database (⚠️ destructive)"
    echo "  dev              Start development servers"
    echo "  test             Run unit tests"
    echo "  test:integration Run integration tests"
    echo "  lint             Run linter"
    echo "  build            Build Docker image"
    echo "  logs             Show Docker logs"
    echo "  down             Stop all services"
    echo "  help             Show this help"
}

# ==========================================
# Main
# ==========================================

case "${1:-help}" in
    install) cmd_install ;;
    db:up) cmd_db_up ;;
    db:migrate) cmd_db_migrate ;;
    db:seed) cmd_db_seed ;;
    db:reset) cmd_db_reset ;;
    dev) cmd_dev ;;
    test) cmd_test ;;
    test:integration) cmd_test_integration ;;
    lint) cmd_lint ;;
    build) cmd_build ;;
    logs) cmd_logs ;;
    down) cmd_down ;;
    help|*) cmd_help ;;
esac
