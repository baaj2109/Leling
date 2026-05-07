# 樂齡生活享老平台
# install / build / dev / run / stop / clean / ios

ROOT    := $(CURDIR)
BACKEND := $(ROOT)/leling-backend
ADMIN   := $(ROOT)/leling-admin
CLIENT  := $(ROOT)/leling-client
IOS     := $(ROOT)/LeLingLife-iOS

EMULATOR_HOST := 127.0.0.1:8080
PROJECT_ID    := leling-local

# Ports we own (backend / admin / client / firestore / emulator UI)
PORTS := 3000 3001 3002 8080 4000

.DEFAULT_GOAL := help
.PHONY: help install install-backend install-admin install-client \
        build build-backend build-admin build-client \
        dev run stop clean ios doctor \
        _emulator _backend-dev _admin-dev _client-dev \
        _backend-prod _admin-prod _client-prod \
        _wait-emulator _wait-backend

help:
	@echo "樂齡生活享老平台 — Makefile 指令"
	@echo ""
	@echo "  make install      安裝後端 / 後台 / 會員端 的 npm 依賴"
	@echo "  make build        編譯後端 + 後台 + 會員端"
	@echo "  make dev          啟動 emulator + 後端 watch + 後台 dev + 會員端 dev"
	@echo "  make run          編譯後啟動 emulator + 三端 (built)"
	@echo "  make stop         關掉 ports $(PORTS) 上的服務"
	@echo "  make clean        刪 build 產物 + node_modules"
	@echo "  make ios          重產 Xcode 專案並打開"
	@echo "  make doctor       檢查所需工具"
	@echo ""
	@echo "Ports:  3000 backend · 3001 admin · 3002 client · 8080 firestore · 4000 emulator-UI"

# ---------- install ----------

install: install-backend install-admin install-client

install-backend:
	cd $(BACKEND) && npm install
install-admin:
	cd $(ADMIN) && npm install
install-client:
	cd $(CLIENT) && npm install

# ---------- build ----------

build: build-backend build-admin build-client

build-backend:
	cd $(BACKEND) && npm run build
build-admin:
	cd $(ADMIN) && npm run build
build-client:
	cd $(CLIENT) && npm run build

# ---------- dev ----------

dev: stop
	@echo ">>> 啟動 emulator / 後端 (watch) / 後台 (dev) / 會員端 (dev)…"
	@$(MAKE) -j4 _emulator _backend-dev _admin-dev _client-dev

_emulator:
	cd $(BACKEND) && npx firebase emulators:start --only firestore --project $(PROJECT_ID)

_backend-dev: _wait-emulator
	cd $(BACKEND) && FIRESTORE_EMULATOR_HOST=$(EMULATOR_HOST) FIREBASE_PROJECT_ID=$(PROJECT_ID) npm run start:dev

_admin-dev: _wait-backend
	cd $(ADMIN) && npm run dev

_client-dev: _wait-backend
	cd $(CLIENT) && npm run dev

# ---------- run ----------

run: stop build
	@echo ">>> 啟動 emulator / 後端 / 後台 / 會員端 (built)…"
	@$(MAKE) -j4 _emulator _backend-prod _admin-prod _client-prod

_backend-prod: _wait-emulator
	cd $(BACKEND) && FIRESTORE_EMULATOR_HOST=$(EMULATOR_HOST) FIREBASE_PROJECT_ID=$(PROJECT_ID) node dist/main

_admin-prod: _wait-backend
	cd $(ADMIN) && npm run start

_client-prod: _wait-backend
	cd $(CLIENT) && npm run start

# ---------- helpers ----------

_wait-emulator:
	@echo "  …等 Firestore emulator (port 8080)"
	@until lsof -ti:8080 >/dev/null 2>&1; do sleep 1; done
	@echo "  ✓ emulator 就緒"

_wait-backend:
	@echo "  …等 backend (port 3000)"
	@until curl -fs http://localhost:3000/api/services/dimensions >/dev/null 2>&1; do sleep 1; done
	@echo "  ✓ backend 就緒"

# ---------- stop / clean ----------

stop:
	@echo ">>> 關閉 ports $(PORTS) 上的服務…"
	@-lsof -ti:3000 -ti:3001 -ti:3002 -ti:8080 -ti:4000 2>/dev/null | xargs -r kill 2>/dev/null || true
	@sleep 1
	@-lsof -ti:3000 -ti:3001 -ti:3002 -ti:8080 -ti:4000 2>/dev/null | xargs -r kill -9 2>/dev/null || true
	@echo "  ✓ stopped"

clean:
	rm -rf $(BACKEND)/dist $(BACKEND)/node_modules
	rm -rf $(ADMIN)/.next $(ADMIN)/node_modules
	rm -rf $(CLIENT)/.next $(CLIENT)/node_modules
	rm -rf $(IOS)/build $(IOS)/DerivedData

# ---------- iOS ----------

ios:
	@cd $(IOS) && xcodegen generate
	@open $(IOS)/LeLingLife.xcodeproj

# ---------- doctor ----------

doctor:
	@echo "node:      $$(node --version 2>/dev/null || echo 'MISSING — 需要 Node 20+')"
	@echo "npm:       $$(npm --version 2>/dev/null || echo 'MISSING')"
	@echo "java:      $$(java --version 2>/dev/null | head -1 || echo 'MISSING — emulator 需要 Java 21+')"
	@echo "firebase:  $$(firebase --version 2>/dev/null || echo '⚠  未全域安裝，npx 也可')"
	@echo "xcodegen:  $$(xcodegen --version 2>/dev/null || echo 'MISSING — brew install xcodegen')"
	@echo "xcodebuild:$$(xcodebuild -version 2>/dev/null | head -1 || echo 'MISSING')"
