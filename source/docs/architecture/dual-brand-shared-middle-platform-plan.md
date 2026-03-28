# 双品牌前台 + 共用自动成交中台（增量演进方案）

## 0. 背景与目标映射

目标域名与品牌定位：

- `zzjt.net`：A 公司多语言外贸前台
- `rbjtglobal.com`：B 公司多语言外贸前台
- 两个前台品牌可独立演进（内容、视觉、语言策略、SEO）
- 但共享一套“自动成交中台”能力（产品、报价、询盘、触达、AI、客户池、ERP）

原则：

1. **增量演进优先**：在现有 monorepo 与 `apps/web + services/* + packages/*` 基础上逐步抽象，避免一次性重写。
2. **域名驱动品牌切换**：同一前台代码可按 host（域名）加载品牌配置。
3. **中台稳定、前台快迭代**：共用业务规则沉淀到 shared/domain 层，品牌差异放在 brand config 与主题层。

---

## 1. 当前 `source/` 目录梳理（现状）

> 以下梳理用于定位“可复用基座”和“需抽象模块”。

### 1.1 应用层（apps）

- `apps/web`：现有 Next.js 前台应用（含营销页、产品页、账号页、多语言字典）。
- `apps/admin` / `apps/home` / `apps/root`：存在多个 app 壳目录（当前可作为后续运营后台/门户演进入口）。

### 1.2 服务层（services）

- `services/gateway`：API 网关路由聚合。
- `services/bff`：BFF 层（含 cart/order/product/user/shipping/payment 路由）。
- `services/core/*`：领域微服务雏形（`product`、`order`、`payment`、`shipping`、`user`）。

### 1.3 包层（packages）

- `packages/shared`：已有 shared 包（当前偏基础能力）。
- `packages/api` / `auth` / `config` / `i18n` / `ui` / `utils` / `hooks`：前台与服务通用包基础。

### 1.4 基础设施（infra）

- `infra/database`：SQL schema、migration、seed。
- `infra/docker`：多镜像构建模板。

### 1.5 结论

当前仓库已具备“前台 + 网关/BFF + 核心服务 + 共享包”的分层基础，适合采用：

- 前台继续以 `apps/web` 为承载，拆分品牌配置；
- 自动成交能力优先抽象到 `packages/shared` 与 `services/core`；
- 逐步把品牌耦合从页面逻辑中移除，沉淀到 `brands/*` 配置。

---

## 2. 建议的“可增量演进”目录规划

> 目标是 **先重构边界，再迁移实现**，每个阶段都可上线。

```txt
source/
├─ apps/
│  ├─ web/                              # 统一前台运行时（按域名切品牌）
│  │  ├─ app/
│  │  ├─ components/
│  │  ├─ lib/
│  │  │  ├─ brand/
│  │  │  │  ├─ resolveBrand.ts          # host -> brandId
│  │  │  │  ├─ brandContext.tsx
│  │  │  │  └─ seo.ts
│  │  │  └─ middle-api/                 # 调用中台 API 的客户端封装
│  │  └─ brands/
│  │     ├─ zzjt/                       # A 品牌配置（文案/主题/导航/联系信息）
│  │     │  ├─ brand.config.ts
│  │     │  ├─ theme.tokens.ts
│  │     │  └─ locales/
│  │     └─ rbjtglobal/                 # B 品牌配置
│  │        ├─ brand.config.ts
│  │        ├─ theme.tokens.ts
│  │        └─ locales/
│  ├─ admin/                            # 后续可承载中台运营端（可选）
│  └─ ...
│
├─ packages/
│  ├─ shared/
│  │  ├─ domain/
│  │  │  ├─ product/                    # 产品库领域模型 + DTO + 校验
│  │  │  ├─ category/                   # 分类领域
│  │  │  ├─ pricing/                    # 报价规则引擎接口
│  │  │  ├─ inquiry/                    # 询盘聚合模型、状态机
│  │  │  ├─ customer/                   # 客户池模型
│  │  │  └─ conversation/               # AI 回复会话抽象
│  │  ├─ integrations/
│  │  │  ├─ whatsapp/                   # WhatsApp 发送接口 + provider 适配
│  │  │  ├─ email/                      # 邮件通知接口 + provider 适配
│  │  │  ├─ ai-reply/                   # AI 自动回复 provider 适配
│  │  │  └─ erp/
│  │  │     └─ odoo/                    # Odoo 接口契约预留（port）
│  │  ├─ workflows/
│  │  │  ├─ auto-quote/                 # 自动报价流程
│  │  │  └─ auto-followup/              # 询盘自动跟进流程
│  │  └─ index.ts
│  ├─ api/
│  │  └─ middle-platform/               # 对中台 API 的 TS SDK
│  └─ ...
│
├─ services/
│  ├─ middle-platform/                  # 新增：自动成交中台聚合服务（建议）
│  │  ├─ app.js
│  │  ├─ routes/
│  │  │  ├─ products.js
│  │  │  ├─ categories.js
│  │  │  ├─ pricing.js
│  │  │  ├─ inquiries.js
│  │  │  ├─ customers.js
│  │  │  ├─ messaging.js                # WhatsApp / Email
│  │  │  ├─ ai.js
│  │  │  └─ erp.js                      # Odoo 预留
│  │  ├─ application/
│  │  └─ adapters/
│  ├─ core/
│  │  ├─ product/                       # 可继续保留并逐步被 middle-platform 编排
│  │  ├─ order/
│  │  ├─ payment/
│  │  ├─ shipping/
│  │  └─ user/
│  ├─ bff/
│  │  └─ routes/
│  │     └─ middle.js                   # 前台统一从 BFF 进入中台
│  └─ gateway/
│
├─ infra/
│  ├─ database/
│  │  ├─ migrations/
│  │  └─ schema.sql                     # 增加中台核心表（询盘、客户池、会话、触达日志）
│  └─ ...
└─ docs/
   └─ architecture/
      └─ dual-brand-shared-middle-platform-plan.md
```

---

## 3. 要抽到 shared 的能力（按你的要求逐项落位）

> 强调：shared 放“领域模型 + 规则 + 接口契约（port）”，具体第三方 SDK 放 services adapters。

1. **产品库**
   - `packages/shared/domain/product`
   - 放产品 DTO、属性模型、多语言字段规范、上下架状态定义。

2. **分类**
   - `packages/shared/domain/category`
   - 放分类树结构、slug 规范、品牌可见性策略。

3. **报价逻辑**
   - `packages/shared/domain/pricing` + `workflows/auto-quote`
   - 放报价参数、阶梯价/地区价接口、折扣策略。

4. **询盘逻辑**
   - `packages/shared/domain/inquiry`
   - 放询盘状态机（new/qualified/quoted/following/closed）。

5. **WhatsApp**
   - `packages/shared/integrations/whatsapp`
   - 定义 `SendMessagePort`、模板参数结构、重试策略接口。

6. **邮件通知**
   - `packages/shared/integrations/email`
   - 定义通知事件（新询盘、报价发出、跟进提醒）与模板数据结构。

7. **AI 自动回复**
   - `packages/shared/integrations/ai-reply`
   - 定义 prompt 输入输出契约、可审计日志字段。

8. **客户池**
   - `packages/shared/domain/customer`
   - 放客户分层、标签、线索来源、最近触达时间结构。

9. **ERP/Odoo 接口预留**
   - `packages/shared/integrations/erp/odoo`
   - 先定义 port（如 `syncCustomer`, `syncQuotation`, `pullInventory`），后续按优先级接入。

---

## 4. 前台按域名切换品牌配置（关键设计）

### 4.1 路由层策略

- 在 `apps/web` 中通过 `middleware` 或 server runtime 获取 `Host`。
- `resolveBrand(host)` 返回 `zzjt | rbjtglobal`。
- 将 brand 注入 `BrandContext`，页面渲染、SEO、导航、文案、主题 token 全部从 brand config 读取。

### 4.2 配置分层

- **Brand Config**：品牌名、logo、主色、联系方式、默认语言、支持语言、社媒链接。
- **Content Config**：页面文案与本地化资源。
- **Feature Flags**：品牌差异能力开关（如某品牌是否启用 AI 自动回复入口）。

### 4.3 API 调用约束

- 前台请求统一带 `x-brand-id`（由服务端根据域名注入，前端不可伪造）。
- 中台按 `brandId` 进行数据隔离（逻辑隔离优先，后续可升级物理隔离）。

---

## 5. 模块实施优先级（先做 / 后做）

## 5.1 先做（P0，2~4 周可落地）

1. **品牌域名切换骨架**
   - `apps/web/lib/brand/*` + `apps/web/brands/*`
   - 保证同一套前台可根据 `zzjt.net`/`rbjtglobal.com` 输出不同品牌。

2. **中台统一入口（最薄聚合层）**
   - 新增 `services/middle-platform`（先只代理现有 product/inquiry 基础能力）。
   - BFF 增加 `middle` 路由，前台只连 BFF。

3. **shared 领域最小集合**
   - `product/category/inquiry/pricing/customer` 的 types + validator + 状态枚举。
   - 先不做复杂规则引擎，先统一契约。

4. **询盘闭环 MVP**
   - 表单提交 -> 入库 -> 邮件通知 -> 后台可查。

## 5.2 后做（P1/P2，按业务量推进）

1. **WhatsApp 自动触达**（模板消息、失败重试、限流）。
2. **AI 自动回复**（建议先“草稿建议 + 人审发送”，再升级全自动）。
3. **自动报价规则引擎**（客户级别/地区/产品线差异化）。
4. **客户池评分与自动分层**（lead scoring）。
5. **Odoo 对接**（先单向同步客户与报价，再双向库存/订单）。

---

## 6. 最小可落地路径（MVP 路线图）

### Step 1（第 1 周）：品牌切换可运行

- 完成 `host -> brand` 解析。
- 抽离品牌配置文件（logo、标题、联系信息、主题色）。
- 首页/关于/联系页先支持双品牌切换。

**验收标准**：
- 同一前台代码在两个域名下展示不同品牌资产。

### Step 2（第 2 周）：中台最小询盘链路

- 新建 `services/middle-platform` + `POST /inquiries`。
- shared 中定义 inquiry/customer 数据结构。
- 表单提交后入库，并触发邮件通知。

**验收标准**：
- 两个品牌都能提交询盘；中台按 `brandId` 标记并可检索。

### Step 3（第 3~4 周）：产品 + 分类共用

- 前台产品列表改为调用中台聚合接口。
- 抽 product/category 到 shared；规范多语言字段。

**验收标准**：
- 双品牌共用产品与分类底座，但可配置展示差异（推荐位/排序）。

### Step 4（第 5 周+）：自动成交增强

- 接入 WhatsApp、AI 回复、客户池分层。
- 预留 Odoo port，并完成最小同步 POC。

**验收标准**：
- 询盘后可自动触达，并沉淀可追踪客户旅程日志。

---

## 7. 迁移实施注意事项

1. **避免一次性搬迁**：先“新目录 + 旧逻辑适配器”，再逐模块迁移。
2. **品牌隔离是硬约束**：任何询盘、报价、客户数据必须带 `brandId`。
3. **中台接口先稳定再扩展**：优先保证 inquiry/product/pricing 的接口长期可用。
4. **可观测性先行**：为自动回复、通知、报价流程增加事件日志与失败补偿机制。

---

## 8. 一句话结论

建议采用“**单前台运行时按域名切品牌 + 单中台服务聚合自动成交能力 + shared 统一领域契约**”的增量重构路线，先把品牌切换与询盘闭环跑通，再逐步叠加报价自动化、触达自动化与 ERP 集成。
