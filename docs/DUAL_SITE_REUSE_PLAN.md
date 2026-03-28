# 双站点同中台实施方案（zzjt.net / rbjtglobal.com）

## 1. 现状梳理（基于当前仓库）

当前仓库已经具备“前后端分层 + BFF + 微服务”的基础：

- 前台主站位于 `source/apps/web`，并且已经把品牌信息集中在 `app/config/site.ts`（公司名、域名、WhatsApp、邮件、导航、分类文案）。
- 中台入口在 `source/services/bff`，统一转发产品、订单、支付等能力。
- 核心服务在 `source/services/core/*`（user/product/order/payment/shipping）。
- 数据层在 `source/infra/database/schema.sql`。

这说明：
- **“不拆两套后台”完全可行**，因为后台本身已是共享式服务架构；
- 当前真正缺的是：**前台双品牌隔离机制**（同能力，不同内容与页面策略）。

---

## 2. 目标原则（与你的要求一一对应）

1. 两个域名前台内容可不同：
   - zzjt.net：询盘转化导向（更强 CTA、更短路径）
   - rbjtglobal.com：品牌与 SEO 导向（更多品牌故事、解决方案、内容页）
2. 中台能力一套：
   - 产品数据、分类、报价逻辑、询盘表单逻辑、WhatsApp CTA、邮件通知、AI 自动回复入口、ERP 对接接口全部共用。
3. 当前阶段先做前台结构区分，不拆后台。

---

## 3. 推荐目录结构（最适配你当前 monorepo）

> 核心思路：**前台按“站点壳层”拆分，业务能力按 shared 复用。**

```txt
source/
  apps/
    web/                      # 统一 Next.js 前台工程（保留）
      app/
        (site)/
          zzjt/               # zzjt 首页与品牌路由（成交导向）
          rbjt/               # rbjt 首页与品牌路由（品牌/SEO导向）
        api/                  # 前台 API route（可保留）
      brands/
        zzjt/
          site.config.ts      # 品牌配置（名称、域名、联系方式、SEO 默认）
          home.schema.ts      # 首页模块配置（CTA 优先级、区块顺序）
          content/            # 文案与FAQ
        rbjt/
          site.config.ts
          home.schema.ts
          content/
      shared/
        components/           # 可复用 UI（Hero, Section, InquiryForm, ProductGrid）
        hooks/
        lib/
          commerce/           # 统一调用 BFF 的 client
          seo/
        styles/

  packages/
    domain/                   # 推荐新增：共享领域模型与业务规则
      product/
      inquiry/
      quotation/
      whatsapp/
      notification/
      ai-reply/
      erp/

  services/
    bff/                      # 单一 BFF，按 x-site 或 host 区分前台策略
    core/
      product/
      order/
      payment/
      user/
      shipping/
```

---

## 4. 前台双站如何区分（不拆后台）

### 4.1 路由/渲染策略

推荐使用 **Host 感知 + 品牌配置注入**：

- 在 Next middleware 或 server component 中读取 `host`。
- 将 `zzjt.net` 映射到 `brand=zzjt`，`rbjtglobal.com` 映射到 `brand=rbjt`。
- 页面组件仍复用 shared 模块，但模块顺序、文案、SEO、CTA 由 brand config 控制。

### 4.2 首页结构建议

#### zzjt.net（成交导向）

首页区块顺序建议：
1. Hero（强承诺 + 快速报价按钮）
2. 快速询盘表单（字段精简）
3. 热门产品/分类（带“立即询价”）
4. 信任背书（交期、质检、服务响应）
5. WhatsApp 固定 CTA + 邮件兜底

#### rbjtglobal.com（品牌/SEO导向）

首页区块顺序建议：
1. Brand Hero（品牌定位）
2. 行业解决方案（可做 SEO 聚合页入口）
3. 产品分类导航（内容型）
4. 文章/案例/FAQ
5. 软性 CTA（Contact / RFQ）

### 4.3 页面与资产差异化

- 允许每站独立：logo、主色、文案、meta title/description、结构化数据。
- 统一复用：InquiryForm、ProductGrid、WhatsAppButton、LeadCapture API。

---

## 5. 后台哪些模块必须共用

以下模块建议全部保持单实例（单数据库/单服务域）：

1. **产品数据服务**：`services/core/product`
2. **产品分类体系**：同 product 域模型维护
3. **报价逻辑**：抽到 `packages/domain/quotation` 并在 BFF 调用
4. **询盘表单逻辑**：BFF 统一校验、入库、去重、风控
5. **WhatsApp CTA 逻辑**：统一链接生成、UTM、来源追踪
6. **邮件通知**：统一 notification service（模板可按 brand）
7. **AI 自动回复入口**：同一 AI gateway，根据 brand/语言走不同 prompt 模板
8. **ERP 对接接口**：统一 outbound adapter（Odoo connector）

---

## 6. 哪些文件应抽成 shared（结合你当前代码）

### 6.1 立即可抽离

从 `source/apps/web/app` 中抽离到 `apps/web/shared` 或 `packages/domain/ui`：

- `contact/page.tsx` 里的询盘表单结构（改为可配置组件）
- `components/zzjt/SiteShell.tsx`（去品牌硬编码，改为传入 brand theme）
- `config/site.ts`（拆成 `brands/zzjt/site.config.ts` 和 `brands/rbjt/site.config.ts`）
- WhatsApp 按钮、联系卡片、CTA 区块作为共享组件。

### 6.2 中台共用逻辑建议位置

- `packages/domain/inquiry/*`：询盘 DTO、校验规则、字段映射
- `packages/domain/quotation/*`：报价规则（阶梯价、MOQ、币种、税运）
- `packages/domain/notification/*`：邮件模板与发送接口
- `packages/domain/whatsapp/*`：链接生成、会话预填文本、来源归因
- `packages/domain/erp/*`：Odoo DTO 与同步状态机

---

## 7. 后续如何接 Odoo / WhatsApp / 自动报价

## 7.1 Odoo 对接（ERP）

建议新增 `services/integration/odoo-connector`（或放在 BFF 的 adapter 层）：

- 入站：中台产生 `InquiryCreated` / `OrderCreated` 事件
- 出站：转换为 Odoo lead / quotation / customer API payload
- 同步策略：
  - P0：异步写入（队列 + 重试）
  - P1：状态回写（odoo_id、sync_status、last_error）

## 7.2 WhatsApp

统一用一个模块生成 deep link：

- 输入：brand、语言、产品、来源页、utm
- 输出：不同品牌可配置号码，但链接生成规则统一
- 同时写入 lead tracking（后续做渠道归因）

## 7.3 自动报价

建议分 3 层：

1. **规则层**：MOQ、阶梯价、币种汇率、运费策略
2. **决策层**：根据询盘字段命中规则并生成报价草案
3. **交互层**：
   - 前台返回“预计报价区间 + 人工确认”
   - 邮件/WhatsApp 推送报价摘要

> 规则层建议放 `packages/domain/quotation`，BFF 只做编排，不写死规则。

---

## 8. 分阶段落地建议（低风险）

### Phase 1（现在）前台结构拆分

- 完成 brand config 双文件
- 首页模块可配置（zzjt 成交导向 / rbjt 品牌导向）
- 统一共享 InquiryForm、WhatsApp CTA 组件

### Phase 2 中台标准化

- 抽离 inquiry / quotation / notification 为共享 domain 包
- BFF 加入 `x-site` 识别与埋点

### Phase 3 集成与自动化

- 接 Odoo connector
- 邮件模板品牌化
- AI 自动回复与自动报价联动

---

## 9. 关键结论

- 你当前仓库技术上已经满足“**双前台 + 单中台**”的基础条件。
- 最优解不是拆两套系统，而是：
  - **前台品牌壳层分离**（内容、SEO、视觉、首页策略）
  - **中台业务能力统一复用**（产品、报价、询盘、通知、AI、ERP）
- 先做前台结构区分是正确顺序，且与后续 Odoo/WhatsApp/自动报价无冲突。
