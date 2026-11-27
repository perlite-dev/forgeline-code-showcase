# ForgeLine Trade Supply — Compiled Output Showcase

> **Live Demo:** [https://forgeline.perlite.dev/](https://forgeline.perlite.dev/) &nbsp;|&nbsp; **Platform:** [https://perlite.dev/](https://perlite.dev/)

[![CI](https://img.shields.io/github/actions/workflow/status/perlite-dev/forgeline-code-showcase/ci.yml?branch=main&label=CI%20Verify)](https://github.com/perlite-dev/forgeline-code-showcase/actions/workflows/ci.yml)
[![CodeQL](https://img.shields.io/github/actions/workflow/status/perlite-dev/forgeline-code-showcase/codeql.yml?branch=main&label=CodeQL)](https://github.com/perlite-dev/forgeline-code-showcase/actions/workflows/codeql.yml)
[![Semgrep](https://img.shields.io/github/actions/workflow/status/perlite-dev/forgeline-code-showcase/semgrep.yml?branch=main&label=Semgrep%20OWASP)](https://github.com/perlite-dev/forgeline-code-showcase/actions/workflows/semgrep.yml)

This repository is a **curated, unmodified vertical slice** of the TypeScript code emitted by the **Perlite AST compiler** for [ForgeLine Trade Supply](https://forgeline.perlite.dev/) (a B2B wholesale ordering & inventory portal).

It is intentionally compact (~25 inspection files) so engineering leaders can audit the **Model YAML → Emitted NestJS, Prisma, and React TSX** mapping in ~90 seconds without wading through a 400-file workspace.

---

## 90-Second Code Inspection Map

| Layer | Declarative Model Input | Unmodified Compiler Output | What to Inspect |
| :--- | :--- | :--- | :--- |
| **Database Schema** | [Order.entity.yaml](model/entities/Order.entity.yaml)<br>[ProductMaster.entity.yaml](model/entities/ProductMaster.entity.yaml) | [schema.prisma](emitted/database/prisma/schema.prisma) | Full 15-entity relational schema with `@@index`, FKs, and audit timestamps |
| **DTOs & Validation** | `Order.entity.yaml`<br>`ProductMaster.entity.yaml` | [Order.entity.ts](emitted/backend/src/modules/Order/Order.entity.ts)<br>[ProductMaster.entity.ts](emitted/backend/src/modules/ProductMaster/ProductMaster.entity.ts) | `class-validator` / `class-transformer` `Create*Dto` & `Update*Dto` stripping system fields |
| **Controllers & RBAC** | [BranchBuyer.role.yaml](model/roles/BranchBuyer.role.yaml) | [Order.controller.ts](emitted/backend/src/modules/Order/Order.controller.ts)<br>[ProductMaster.controller.ts](emitted/backend/src/modules/ProductMaster/ProductMaster.controller.ts) | `@UseGuards(JwtAuthGuard, PermissionsGuard)`, `@RequirePermission(...)`, cursor pagination, bounded errors, `BaseEntityController` inheritance |
| **Business Action Services** | [DispatchToErp.EXECUTE.logic.yaml](model/logic/Order/DispatchToErp.EXECUTE.logic.yaml)<br>[ApplyStockUpdate.EXECUTE.logic.yaml](model/logic/ProductMaster/ApplyStockUpdate.EXECUTE.logic.yaml)<br>[SyncProductFromPim.EXECUTE.logic.yaml](model/logic/ProductMaster/SyncProductFromPim.EXECUTE.logic.yaml) | [DispatchToErp.service.ts](emitted/backend/src/modules/Order/services/local/DispatchToErp.service.ts)<br>[ApplyStockUpdate.service.ts](emitted/backend/src/modules/ProductMaster/services/local/ApplyStockUpdate.service.ts)<br>[SyncProductFromPim.service.ts](emitted/backend/src/modules/ProductMaster/services/local/SyncProductFromPim.service.ts) | Split-Function Service Bundles with AST-protected `// === PERLITE_ACTION_POINT: EXECUTE ===` blocks inside transactions |
| **Domain Event Listeners** | Event trigger wiring on `ProductMaster` | [OnStockLevelUpdateListener.ts](emitted/backend/src/modules/ProductMaster/listeners/OnStockLevelUpdateListener.ts)<br>[OnProductCatalogueSyncListener.ts](emitted/backend/src/modules/ProductMaster/listeners/OnProductCatalogueSyncListener.ts) | `@OnEvent(...)` subscribers with `tenantId` mismatch checks and `createTenantScopedDbProxy` context |
| **Generated Unit Specs** | Synthesized from entity + logic schemas | [DispatchToErp.service.spec.ts](emitted/backend/src/modules/Order/services/local/DispatchToErp.service.spec.ts)<br>[ApplyStockUpdate.service.spec.ts](emitted/backend/src/modules/ProductMaster/services/local/ApplyStockUpdate.service.spec.ts)<br>[SyncProductFromPim.service.spec.ts](emitted/backend/src/modules/ProductMaster/services/local/SyncProductFromPim.service.spec.ts) | Self-contained Vitest unit tests exercising transaction & domain logic paths |
| **React UI & Action Hook** | [OrderTracking.screen.yaml](model/screens/OrderTracking.screen.yaml)<br>[Order Lines.panel.yaml](model/screens/OrderTracking/Order%20Lines.panel.yaml) | [OrderTracking.tsx](emitted/frontend/src/screens/OrderTracking.tsx)<br>[OrderTracking.actions.ts](emitted/frontend/src/screens/OrderTracking.actions.ts) | Clean presentational React TSX decoupled from its externalized `useOrderTrackingActions` hook |

---

## Repository Boundaries

- **100% Unmodified Compiler Output:** Every file in [`model/`](model), [`emitted/database/`](emitted/database), [`emitted/backend/src/modules/`](emitted/backend/src/modules), and [`emitted/frontend/src/screens/`](emitted/frontend/src/screens) is copied verbatim from Perlite's ForgeLine build.
- **Minimal Showcase CI Stubs:** Directories outside the vertical slice (`emitted/backend/src/system/`, `emitted/backend/src/prisma.service.ts`, and `emitted/frontend/src/{context,hooks,utils,panels,components}/`) contain small typed contract stubs so `prisma validate`, `tsc --noEmit`, `eslint`, and `vitest` execute cleanly in CI while keeping Perlite's private UI panel engine and runtime internals separate.
- **Need a Full Runnable Repo?** Explore the live application at [https://forgeline.perlite.dev/](https://forgeline.perlite.dev/) or request a **48-Hr Compiled Prototype** at [https://perlite.dev/](https://perlite.dev/).

---

## Local Verification

```bash
npm ci
npm run verify:all   # runs prisma validate + tsc (backend & frontend) + eslint + vitest
npm audit
```
