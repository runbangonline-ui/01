# apps/web

RBJT Global 面向所有访客的公开网站（PC + Mobile + 平板浏览器访问）。
- 展示公司与产品
- 公开营销页面
- 用户注册 / 登录入口
- 购物车、下单、订单查询（轻量前端）

## 目录分层（对标阿里国际站）

```text
apps/web/
 ├── app/
 │   ├── (marketing)/[lng]/   # 营销与官网内容
 │   ├── (commerce)/[lng]/    # 产品、交易流量
 │   ├── (account)/[lng]/     # 登录、账号中心
 │   └── [lng]/               # 语言布局与兜底 404
 ├── components/              # 站点级 UI 组件
 ├── lib/                     # 通用工具与 SDK 包装
 ├── seo/                     # Metadata / robots / sitemap 配置
 └── public/                  # 静态资源
```
