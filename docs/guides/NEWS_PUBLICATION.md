# 新闻发布契约

新闻正文沿用 Starlight docs 集合与原有 URL（`news/<slug>.mdx` 或
`en/news/<slug>.mdx`）。首页和双语新闻索引从内容集合读取已发布正文，不再维护
独立的文章卡片数据。

- 每篇新闻正文必须显式声明顶层 `draft: true` 或 `draft: false`，使用普通布尔值。
- `news.locale` 必须为 `zh` 或 `en`，与条目路径一致。
- 已发布条目必须声明 `news.publishedAt`，使用引号包裹的 ISO 月份
  （`YYYY-MM`）或日期（`YYYY-MM-DD`）。只有月份证据时保留月份，不虚构日期。
- 草稿设置 `draft: true`，未获审核不填发布日、不转换为已发布状态。
- 无正文的历史车队动态只作纯文本展示，不生成假链接；无真实译文不自动复制。
- 搜索构建验证所有新闻条目的元数据，沿用真实 Starlight 路由及 draft/fallback
  排除规则；sitemap 在配置阶段使用同一显式 draft 标记。后续 #307 将收敛全站
  sitemap 可索引性规则。

```yaml
draft: false
news:
    locale: zh
    publishedAt: '2024-12'
```

该例仅描述已有发布日期的精度，不是新发布内容。

发布前运行仓库规定的完整门禁；另需以生产形态 SSR 检查中英文首页、列表、旧正文
URL、草稿直连与 fallback、真实 Pagefind 查询及 sitemap。
