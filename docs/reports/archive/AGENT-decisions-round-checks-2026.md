# Agent 历史轮次决策核查归档（2026-10 ~ 2026-11）

> 从 `.agent/DECISIONS.md` 归档的逐轮决策核查与历史未决快照，只读留痕。

## 本轮决策核查（2026-11-28）

**pending=0。** D-001 至 D-022 继续生效。当前没有新增产品取舍。

- **预览文档。** #323 从 #301 拆出当前分支预览指引，复用现有本机 SSR 命令。测试 Worker 的隔离实现仍由 #301 跟踪。生产发布和真实远程测试发布沿用各自的既有授权。
- **待审交付。** #303、#305、#306、#312、#313 的技术证据已核对，独立审查为剩余外部条件。#306 验收后再排复用同一内容配置的 #302。#318 沿用现有 CSP 与导航方式。
- **凭据和发版。** #321 仅覆盖 Lighthouse 路径的既有 Owner 授权。仓库级凭据处置仍由 Owner 验证。#101 默认 B、#197 默认 C、#280 的独立凭据范围和 #295 的发版边界均继续适用。
- **里程碑。** M5 加入 #323，实际为 1/8，仍按 D-020 收口。M4 维持 9/9 已关闭。

## 本轮决策核查（2026-11-23）

**pending=0。** D-001 至 D-022 继续生效。本轮没有需要裁决的新增产品取舍。

- **修复批次。** M4 维持 GitHub Milestone #3 已关闭 9/9。新建 M5（GitHub Milestone #4）追踪已确认的现存缺陷及验证基线，成员为 #297、#302–#307。M5 收口仍由 D-020 判定，Q4 新功能仍按 D-017 暂缓。
- **依赖基线。** #297 已在 `1a4d677` 通过。主干 Node 基线为 `22.23.4`，依赖审计零豁免。#306 承接剩余模板检查和 README 声明；共享工作区的既有 Node 改动不属于今日基线。
- **CSP 边界。** #292 验收范围是调查。#303 可以恢复现有整页 SSR 安全和缓存契约；阅读进度由独立 Issue 承接，保持现有的 CSP 规则与 ClientRouter。报告提出的新增放行规则及全站导航方式变化均未列入本轮队列。
- **发版与外部凭据。** #295 的主干审计依赖已解除，PR #274 缺当前 head 完整检查，沿用该 Issue 的独立发版、生产授权边界。#101 保持单机 OAuth 默认，#197 保持已确认方案 C，#280 可选 Projects 凭据继续独立跟踪。
- **时长。** #296 两种时长口径有可复核的历史结论；部分重跑的 attempt 内墙钟仅能解释实际参加重跑的 jobs。#299 是现有观测入口，当前默认窗口 P95 473 秒，保留 360/90 秒阈值和 20 样本。CI、包源和 runner 变更未进入今日队列。

## 本轮决策核查（第116轮，2026-11-04）

**pending=0；D-001..D-022 继续生效。无新用户问题，不新增仅属任务细节的长期决策编号。**

- **权威来源与上一轮推断更正**：gh 可用（repo / workflow / read:org / gist），Issue 为权威，`TASKS.md` 从真实 Issue 整体重写。上一轮因 `Bash` / `Write` / `Edit` 被 `dontAsk` 拒绝只能读陈旧 `TASKS.md`，据此推断「#289 无报告、无验收证据、M4 9/10 OPEN」；本轮 `gh` 核实后更正：#289 有 1.7 全字段执行报告（Execution 第115轮，10-27T11:48:26Z）、#279 / #262 有第115轮补充报告、#289 已是 `status:review`、PR291 已合入并部署。**「报告缺失 / 交接断链无报告」不成立**，真实缺口只是日报 / STATE / HANDOFF / §7.4 未追加。旧推断不延续、不改写旧日报；此更正本身即「查得到的不问」的落实。
- **五单独立验收通过并关闭**：#286（只读调查交付认可，P95=729s>360 与底层根因未知保留）、#287（初始化重入切片，`git show` 核实 await 后同步重检）、#279（AC3 由 #289 补齐）、#262（原九项 AC3 转通过，其余八项沿用已认可证据）、#289（1.7 报告 / diff / CI / 生产证据充分，补 P1）。验收 comment 6634076909 / 6634078031 / 6634079195 / 6634079897 / 6634081684。连续两次部分通过后的最后缺口由单一窄任务消除，不第三次宽泛重试（§3.6），不为发版缩减原九项 AC。
- **#289 流程裁定**：原为 `auto-discovered` 未分诊，由 Executor 依据已由 Planner 批准的 #279 AC3 自行准入实施。因缺口属实现层、低风险可回滚、且报告明确记录理由并请 Planner 复核，**认可实施并补定级 P1**；但记录为流程提醒 —— 后续 `auto-discovered` 须先经 Planner 分诊再进 ready，不得先实施后补分诊。不追加 M4 成员，不扩大已冻结的九成员范围。
- **M4 显式关闭与发版解禁**：REST milestone #3 成员 9（closed 9 / open 0），汇总与成员一致；按 D-020 由 Planner 显式 `PATCH state=closed`。#292 与 #287 / #289 改动无关、不在原九项 AC，不并入完成信号；M4 内无新的不一致，可诚实说已收敛。PR274 `1.4.0` minor 持合解除，按 §11.1 minor 随 Milestone、发版时机不请示（§1.7），由新建 #295 承接。
- **两个新 auto-discovered 治理**：#294（duration-budget 定时告警，P95=632s>360）与 #286 实质相同，按重复互链后关闭被合并者，**不按「抖动」轻率消除真实告警**，也不新建重复实施单；#292（SPA 导航内联脚本被当前文档 CSP 拦截）分诊 P2 / ready，范围严格限定为只读定位脚本清单 / 影响面 / ≥2 修法方向，零代码变更。新建 #296（P3）承接 #286 的跨 attempt 采样口径只读澄清。
- **#292 红线边界**：修法涉及 CSP / 内联脚本安全策略（`script-src` 放宽 `unsafe-inline`、新增 nonce / hash 放行、改 ClientRouter 脚本注入），属 §1.10 红线相邻。本轮只批准只读定位；任何修法须另轮由 Planner 决策、必要时按 6.2 问用户，绝不「先让 Executor 试试看」。
- **既有默认不变**：#101 blocked 默认 B、#197 needs-info 默认 C（#295 发版沿用手工触发 Release PR CI，不擅自改 PR 级 CI）、#280 blocked 独立 Projects 凭据域、D-015 majors 暂缓、D-017 Q4 不启动新功能。#295 不摄入 PR186 / PR209，#296 不实施受控安装环境 / 包源改造（触发条件记入 AC 但不入 ready）。
- **证据与边界**：本轮实跑 fetch / pull、git show / diff、gh Issue / PR / CI 读写、curl 单请求生产头体 nonce 比对（`evZykEnu6MaSff5vingMlQ`，27 script nonce 一致，private 缓存，清单 404）、`pnpm format:check`（exit 0）与 `pnpm build`（两次 exit 1，如实保留）；未重跑全量单测 / E2E / LHCI / 部署，采用已核实远端门禁 `40495541570` success 与真实生产表面证据。**本地 build 失败归因**：Astro 主构建 Complete，但 `[search-index]` 阶段本地 wrangler dev 对 4 个路径返回 404，strip proxy 与热启复测后连 `/labs/` / `/en/join/` 也 404、仅 `/` 200；sitemap 含这些 URL、生产正常、PR291 CI 含 Build success ⇒ 本机 wrangler dev 的 ASSETS / 路由绑定限制，非代码回归，**不据此 reopen #262、不改 `scripts/search/build-index.ts` 或任何配置**。发版以远端完整 SHA CI 为准（已写入 #295 开工提示）。inbound 七路径内容级 diff 空、其余 38 文件差异属 fork 落后，不反向引入。无代码 / 测试 / 验证脚本、无合并或部署动作。

## 本轮决策核查（第113轮，2026-10-26）

**pending=0；D-001..D-022 继续生效。无新用户问题，不新增仅属任务细节的长期决策编号。**

- **独立验收而非照单收口**：#281 索引路由修复通过关闭（6417321248）；#279 部分通过退回 in-progress（6417355478）；#262 第二次部分通过退回 in-progress（6417363659）。原生生产首次加载出现同一外壳内两个 PagefindUI / 可见 input，现有 `.first()` 绕过，英文截图 `.tmp/planner113-en-search.png` 可核对。真实中英检索/VCU/负例/SPA/关闭行为已通过，不能据此替代内部 UI 唯一性。
- **连续两次未全通过的拆窄处置**：#287 是唯一剩余实现切片，只处理初始化异步重入与 await 期间容器失效边界、更新有区分力回归；#279/#262 仅保留父验收责任，不安排第三次宽泛盲试、不缩原九项 AC。异步重入是源码支持的优先假设，未由 Planner 写修复或测试来代替 Executor 验证根因。
- **M4 未收敛**：实际成员 REST/GraphQL 一致为 6 closed / 3 open（#262/#279/#287），总数 9；不采纳昨日日报建议的 8/8 收口。PR274 `1.4.0` minor 继续持合（6417370626），只在实际 open 归零且 Planner 显式关闭 M4 后释放，不为发版加速改变 D-020。
- **#286 仅准入只读调查**：P2/low、ready、无 milestone；4 个离群 run 已定位安装/调度长尾，但安装底层根因尚缺原始日志核对。Executor 读日志及现有 `--dry-run` 后报告，不能先改 CI、缓存、runner 或阈值，不因耗时异常自动突破高风险红线；独立运维调查不阻塞 M4 功能收口，也不为单点调查创建 M5。
- **既有默认不变**：Secrets 实测仍仅 CODECOV_TOKEN / PROJECT_TOKEN，#101 blocked 默认 B；#197 needs-info 默认 C；#280 可选 Projects 独立凭据域 blocked；D-015 majors 暂缓、D-017 Q4 不启动新功能。均非新 pending，不重复询问。
- **证据与权限边界**：本轮 14 条行为单测/audit exit 0，生产真实查询、负例、SPA、nonce/私有缓存/清单边界实测；完整代码合入 SHA CI success，metrics 中间 SHA Pipeline cancelled 如实保留，最终 main Pipeline success。生产当前 b0f72473 为 100%，无新部署。无代码/测试/验证脚本；ENV/DIARY 只读，按仓库强制要求仅追加 STATE/HANDOFF 与 WORKFLOW §7.4 接力，不覆盖 Executor 现场。

## 本轮决策核查（第111轮，2026-10-25）

**pending=0；D-001..D-022 全部生效。本轮无需要用户回答的新问题，不重复询问已确认默认项。**

- **跨日核实与验收**：自昨日第109轮（`1024167`）及今日第110轮跨日核实（`36f7331`）以来，Execution Agent 尚未启动新会话，当前 `in-review=0`。第109轮对 #270（done/closed）、PR276（已上线）、PR274（`1.4.0` minor 持合）及 #262（不通过退回 `in-progress`，拆出 #279/#281）的结论全部保持有效；#262 退回距今约 22.4 小时，未达 24 小时无日报更新阈值，不构成疑似中断。
- **今日队列保持 2 个 ready**：`#279`（P1，恢复窄屏搜索可见入口与完整查询交互）→ `#281`（P2，修正搜索清单为真实 Starlight 路由并收录不同名英文正文），父单 `#262`（P2，`in-progress`）保留原九项 AC 整体验收责任。M4 真实成员进度仍为 `5 / 8`（REST 与 GraphQL 成员列表一致为 5 closed / 3 open；REST milestone 汇总仍为 `open=2, closed=5`，不据此缩范围或提前关 M4）。
- **常态顺手项 PR #282**：今日定时任务如期生成 `chore(metrics): update project progress snapshot`（head `5216fc82`，`src/data/metrics/project-progress.json` +51/-51）。只读核验 63 键路径 schema 完全一致（数组容器长度与根结构相等），判定为常态顺手项，待 Executor 按既有规则（update-branch 触发 checks 绿后合入 + 部署时随验双语看板）顺手处置，不占 ready 队列名额。
- **既有默认与阻塞复核**：`actions/secrets` 确认仍仅 `CODECOV_TOKEN` / `PROJECT_TOKEN`，`#101` 维持 `blocked` 与单机 OAuth 默认 B；`#197` 维持 `needs-info` 与默认 C（手工触发 Release PR CI）；`#280` 维持 `blocked`（可选 Projects 的 `PROJECT_TOKEN` 独立凭据域，Projects 非任务 SSOT，不扩权、不改 workflow）；`PR #186/#209` majors 按 D-015 暂缓；Q4 按 D-017 不启动新功能。
- **证据闭环**：`36f7331ecc5d0fd6c27bd314b4d5cd75b150ecd0` 远端 CI 三工作流（Pipeline `40113127406` / Release Please `40113127453` / Secret Scan `40113127408`）与 OpenWiki Update（`40195570871`）全 `completed/success`；`pnpm quality:audit` exit 0（0 豁免）、`supply-chain-watch` exit 0、Dependabot/Secret scanning 告警均 0；`wrangler deployments list` 确认生产仍为 `027692c7-dbb3-4abc-81d8-e5b86c9f33f6`（100%），首页两次独立单请求各 27 个 `<script nonce>` 与同请求 CSP 一致（`wXsjcF_8aJVDESD0JIVXjA` / `cBWJDCMNo5ABR3eYIdp1qA`）且跨请求不同；`/_search-manifest.json` → 404、`/pagefind/pagefind.js` → 200。无代码/测试修改，无新部署。

## 本轮决策核查（第110轮，2026-10-25）

**pending=0；D-001..D-022 全部生效。本轮无需要用户回答的新问题，不重复询问已确认默认项。**

- **跨日现场与验收**：自昨日第109轮（`1024167`，2026-10-24T15:33Z）完成第108轮产出验收后，Execution Agent 尚未开启新会话，当前 `in-review=0`。第109轮对 #270（done/closed）、PR276（已上线）、PR274（`1.4.0` minor 持合）及 #262（不通过退回 `in-progress`，拆出 #279/#281）的结论全部保持有效；#262 退回仅约 1.2 小时，不构成 24 小时疑似中断。
- **今日队列保持 2 个 ready**：`#279`（P1，恢复窄屏搜索可见入口与完整查询交互）→ `#281`（P2，修正搜索清单为真实 Starlight 路由并收录不同名英文正文），父单 `#262`（P2，`in-progress`）保留原九项 AC 整体验收责任。M4 真实成员进度仍为 `5 / 8`（REST 与 GraphQL 成员列表一致为 5 closed / 3 open；REST milestone 汇总仍为 `open=2, closed=5`，不据此缩范围或提前关 M4）。
- **既有默认与阻塞复核**：本轮重查 `actions/secrets`（首跑瞬时 `EOF`，重跑确认仍仅 `CODECOV_TOKEN` / `PROJECT_TOKEN`），`#101` 维持 `blocked` 与单机 OAuth 默认 B；`#197` 维持 `needs-info` 与默认 C（手工触发 Release PR CI）；`#280` 维持 `blocked`（可选 Projects 的 `PROJECT_TOKEN` 独立凭据域，Projects 非任务 SSOT，不扩权、不改 workflow）；`PR #186/#209` majors 按 D-015 暂缓；Q4 按 D-017 不启动新功能。
- **证据闭环**：补验第109轮未等待的 `1024167c150b628b165ba47a96ddafeddecd85ee` 远端 CI，Pipeline `40107528344` / Release Please `40107528322` / Secret Scan `40107528321` 全部 `completed/success`；本轮 `pnpm quality:audit` exit 0（0 豁免）、`supply-chain-watch` exit 0、Dependabot/Secret scanning 告警均 0；strip 本地 proxy 后 `wrangler deployments list` 确认生产仍为 `027692c7`（100%），首页两次单请求各 27 个 `<script nonce>` 与同请求 CSP 一致且跨请求不同（`I1SggrbOB8ogfVFXUH_pdw` / `GoMabhgcrtwvm-wWA6lvzg`）。无代码/测试修改，无新部署。

## 本轮决策核查（第109轮，2026-10-24）

**pending=0；D-001..D-022继续生效。无需要用户立即拍板的事项；下方第105/107轮及“未决”日期小节均为历史核查，不覆盖本轮事实。**

- **验收**：#270通过并关闭（6386000882）；#262不通过且报告部分勾选失实（6386001757），review→in-progress，原AC3窄屏及真实routes/英文收录未完成。认可桌面双语查询与nonce/当前部署证据，不将全部报告判为虚构；要求追加更正，不改旧日报。
- **今日ready=2**：#279（P1，窄屏可见检索）→#281（P2，真实路由/英文收录），无硬依赖，父单262保留全部原AC。M4真实5/8且OPEN，不是日报建议的6/6收口；REST/GraphQL成员一致，REST汇总2/5仍漏一个open，不据此缩范围。
- **发版**：PR274实际已重算1.4.0 minor，第108轮按§11.1持合正确；原第107轮1.3.2 patch指令过时。按D-020等全部验收与显式关闭M4后再合，不新增发版取舍。
- **可选Projects**：#280为P3/blocked、无milestone。源码使用PROJECT_TOKEN，而#197的release链使用RELEASE_PLEASE_TOKEN或GITHUB_TOKEN；不合并不同凭据域。10-22日报已有同路径失败，“首次执行”原调查结论不成立；本机gh缺scope不能证明Actions令牌权限。沿WORKFLOW§4既有Projects非任务SSOT事实暂缓，不补凭据、不改权限、不以禁用job掩盖错误，不制造重复调查来凑队列。
- **既有默认**：#101仍缺CLOUDFLARE_API_TOKEN，单机OAuth默认B；#197默认C手工触发；PR186/209 majors暂缓；D-017不启动新功能。无需重复提问，不将常驻单计入M4。
- **证据边界**：本轮原生Chromium生产双语查询/点击、中文高亮/负例、看板与两请求nonce、真实英文误排对照已实跑；PR/完整SHA CI与部署只读核验。现有15条分类器单测全绿不能证明未覆盖的英文不同名slug边界正确。browser helper包装Worker、探针初始化时序与badge解析器失败均保留，不把它们冒称产品通过；无生产代码/测试/验证脚本或部署。
- **接力所有权**：PLAN/TASKS整体刷新；按仓库强制回写规则仅追加STATE/HANDOFF接力补记与WORKFLOW§7.4，不覆盖Executor现场，ENV/DIARY只读；下一棒自行刷新旧“搜索恢复/无进行中/待6项收口”口径。

## 本轮决策核查（第105轮，2026-10-23）

**pending=0；D-001..D-022生效。本轮无需要用户回答的新问题，不重复询问既有默认。**

- **验收先行**：#266/#264已独立验收关闭；#263仅部分通过，未合入PR271，不能凭PR绿、总大小或旧哈希说已完成。原停止报告属实，验收差距明确留Issue，不替Executor实现。
- **#263工程阻碍已排清**：恢复ready，先同基main受控A/A、A/B保存原始产物，仅精确归一确证的唯一manifest.key；其余差异必须保留原始证据并blocked。不得改ASTRO_KEY/SESSION或广泛忽略manifest，不补造旧字节。这是单内验证前置澄清，不放宽零真实业务变化，不需产品决策。
- **#262准入**：#266更正后的go已核准，按D-022及Issue完整AC恢复现有搜索，保持SSR/nonce，不以调查或索引文件存在替代生产查询。fallback去重是明确工程策略，不再留给Executor凭空决定。
- **两条发现已分诊**：#268恢复既有英文season-notes正文与稳定URL（P2）；#270只修中文例图为现有WebP（P3）。均具范围/非目标/无依赖/可测AC，纳入M4，未扩展新功能。
- **M4事实计数2/6**：GraphQL与REST成员列表一致，两done/四open；REST汇总仍open=1/closed=0不一致，显式保留差异、不据此关闭Milestone。#101/#197不占M4。
- **既有默认不变**：#101本轮Secrets仍仅CODECOV_TOKEN/PROJECT_TOKEN，blocked，单机OAuth默认B；移除并列backlog状态但不改部署策略。#197维持已确认默认C手工触发，needs-info观察项不自动转ready；majors暂缓，Q4不启动新功能。
- **证据边界**：PR267部署Version6c003201与本轮首页/双语看板只读核验一致，不含PR271，搜索仍未修复。首次metrics严格类型探针发现dueDate:null后，核对采集器既有nullable契约；键路径64/64一致，不伪称首次全绿。未重跑整套生产门禁、未重新部署。
- **权限与交接**：PLAN/TASKS为本轮快照；按仓库强制接力要求仅追加STATE/HANDOFF补记，不覆盖Executor旧现场，ENV/DIARY不改。全部任务沟通走Issue评论；不写代码、测试或验证脚本，不自行合入PR271。

## 本轮决策核查（第107轮，2026-10-24）

**pending=0；D-001..D-022 生效。本轮无需要用户回答的新问题，不重复询问既有默认。**

- **第106轮三项交付验收关闭**：#272（审计门禁修复，D-021 处置，验收 6383838267）、#263（PR271 受控验证后合入 c2933cd，验收 6383840571）、#268（英文 season-notes 恢复并上线，验收 6383842437）。M4 实际 4/6，REST 汇总计数仍失真，不据此收口。
- **#263 两处执行层扩展均予采纳（单内验收裁定，不升格长期决策）**：① 归一化口径从"仅 manifest.key"扩为"A/A 证实的两类自然波动"（key + assets 数组顺序）——字面口径在本工具链对 A/A 自身即不成立，以 A/A 为基线证明"无自然波动之外的新差异"正是第105轮前置的本意，且原始产物/哈希/比较器全部留存；② D-002"CI 全绿"字母不满足系 #272 当日新公告所致、与本 PR 零锁文件 diff 且本地复现，PR273 修复后最终 checks 绿。两处均如实上报，不判报告失实。
- **#262 中断现场处置**：第106轮 10:48 领取后会话中断约 9 小时，工作区未提交 WIP（分支 agent/issue-262-search-index@65ae62f）原样保留——是 Executor 现场，Planner 不触碰、不重置、不代报告；下一棒先建 2026-10-24 日报补全天记录（追加式），再恢复实施。24 小时无日报更新才触发"疑似中断"标记，当前未到。
- **常态顺带项授权**：PR #274（release 1.3.2，patch 档）按 §11.1 CI 绿后合入 + §11.2 四方核验；PR #276（bot metrics）schema 契约核查后合入；两者合并后一次 deploy:worker + 线上 nonce 验收。
- **既有默认不变**：#101 blocked（Secrets 仍仅 CODECOV_TOKEN/PROJECT_TOKEN，单机 OAuth 默认 B）；#197 needs-info（默认 C 手工触发）；majors PR186/209 暂缓（D-015）；Q4 不启动新功能（D-017）。
- **证据边界**：本轮只读验证（git show、CI/checks/milestone 读取、生产 curl 首页 nonce 头体一致与 season-notes 内容/refresh=0、inbound 巡检无新工作），未跑全套门禁——接受 main@65ae62f Pipeline success 为门禁证据。未写代码/测试/验证脚本，无新部署（生产沿用 Version 596a1212，搜索未修复）。

## 未决（第 102 轮刷新，2026-10-22T11:33Z）

**第 102 轮：pending 仍为零（D-001..D-021 全部生效），本轮未向用户提出任何问题。**

- **新事实与 P0 插队**：npm/OSV 于 2026-10-22 发布 2 条 `@vitest/mocker` / `vitest` 中危安全公告（`GHSA-qxg6-89mg-rqv8`、`GHSA-xp26-3454-mjgp`），`pnpm quality:audit` 实测 **exit 1**。按 **D-021** 新建 **#260（P0 · ready）** 并排在今日队列首位。上游已发布 `vitest@4.1.12` / `@vitest/coverage-v8@4.1.12` / `@vitest/mocker@4.1.12`，属 semver 兼容的 4.x patch 升级，不触发 D-015，保持零豁免策略，在 §6.1 自主授权范围内，不需用户裁决。
- **#258（P2 · ready）前置依赖更新**：Release PR #257（`v1.3.1`，patch）收尾任务保持 ready，但明确前置依赖为 #260 合入主干恢复 audit 全绿后再行合并（避免带漏洞发版及 main push 潜伏红；合并 #260 后 release-please 将自动追加其 fix 至 PR #257）。
- **顺手项在位**：bot metrics PR **#259** 于 2026-10-22T04:43Z 如期生成（diff 仅 `project-progress.json` 42+/42- 纯值漂移），待 Executor 在 #260 / #258 之后按常态指令处置，不提前合入。
- **验收队列**：昨日/历史 in-review 任务为零（#254 已于第 101 轮规划验收关闭并打 `status:done`；此后 Executor 尚未开工）。
- **人类侧事项不变**：**#101** 复核 Actions Secrets 仍仅 `CODECOV_TOKEN` / `PROJECT_TOKEN` ⇒ `blocked` 有效，本地 OAuth 部署可用；**#197** 维持 needs-info 默认 C（用户 2026-10-12 已确认）。
- **M4 仍不创建**：单点依赖安全热修不构成需要系统排期的新工作束（D-020 第 3 条）。

## 未决（第 101 轮刷新，2026-10-21T15:06Z）

**第 101 轮：pending 仍为零（D-001..D-021 全部生效），本轮未向用户提出任何问题。**

- **#254 验收通过并关闭**：11 项标准逐条亲跑，报告失实 0 处；`pnpm quality:audit` exit 0（零豁免）、vite 单一 `8.3.5`、双 SHA CI 三连 success、dependabot 告警 0、Version `ac0be9c8` 上线且单请求 nonce 一致；已打 `status:done` 并关闭（`closedAt=2026-10-21T15:06:28Z`）。
- **#258 建单（P2 · ready）**：Release PR #257（`v1.3.1`，patch）收尾。属 `WORKFLOW §11.1` 第 1 档 + D-012 授权范围，**无需用户裁决**；同日不重复发同一档的约束已满足（v1.3.0 于 2026-10-20 UTC 发布）。
- **#257 PR checks 为空**：再次实证 #197 所述 GITHUB_TOKEN 链式抑制；处置限定在既有手工触发手法内（空提交 / 重跑 release-please / update-branch），不得手工改版本号或 rebase。
- **#197 保留跟踪（不关闭）**：用户 2026-10-12 已确认默认 C（维持手工触发）；本轮 #257 再次实证其成本。未按「连续两个 Milestone 未动」关闭的理由：该单已获用户答复且具备明确信号触发条件（发版频率/PR checks 空），属常驻观察项而非饥饿任务；如后续手动触发成本显著上升，再提交用户重评。
- **#101 复核**：Actions Secrets 仍仅 `CODECOV_TOKEN` / `PROJECT_TOKEN` ⇒ `blocked` 有效，本地 OAuth 部署不阻塞交付。
- **M4 仍不创建**：稳态期无待排期工作束（D-020 第 3 条）。
- **顺手项**：当前无开放 bot metrics PR；下一张预计 2026-10-22T04:4xZ 前后生成，按常态指令处置、不建单。

## 未决（第 100 轮刷新，2026-10-21T11:45Z）

**第 100 轮：pending 仍为零（D-001..D-021 全部生效），本轮未向用户提出任何问题。**

- **P0 任务维持**：#254（升级 vite 至 ≥8.3.3，零豁免恢复 audit 绿）处于 `ready`，为今日唯一执行任务；HEAD `afde255` CI run 39515308926 failure（Audit 唯一失败）实证 main 处于红灯，待 Executor 修复。
- **顺手项在位**：bot metrics PR **#255** 于 2026-10-21T04:44Z 如期生成（`project-progress.json` 43+/43-），待 Executor 在 #254 合入后再行处置（勿提前合入染红）。
- **验收队列空**：#251 保持 `CLOSED/COMPLETED` + `status:done`；M3 `closed`；`v1.3.0` 仍 Latest。
- **M4 仍不创建**：单点热修不构成需要排期的工作束。
- **人类侧事项不变**：**#101** 复核 `actions/secrets` 仍仅 `CODECOV_TOKEN` / `PROJECT_TOKEN` ⇒ `blocked` 有效；**#197** 维持 needs-info 默认 C。

## 未决（第 99 轮刷新，2026-10-20T23:40Z）

**第 99 轮：pending 仍为零（D-001..D-021 全部生效），本轮未向用户提出任何问题。**

- **新事实**：3 条 vite 公告（18:30–19:52Z）在无代码变更下使 audit 门禁变红。按 **D-021** 建 **#254**（P0）并放入今日队列——属 8.x patch 抬版（低风险、可回滚、非 major），在 §6.1「可自行决定」范围内，不需用户裁决。
- **验收队列空**：#251 保持 `CLOSED/COMPLETED` + `status:done`；M3 `closed`；`v1.3.0` 仍 Latest。
- **M4 仍不创建**：单点热修不构成需要排期的工作束。
- **人类侧事项不变**：**#101** 第 99 轮复核 `actions/secrets` 仍仅 `CODECOV_TOKEN` / `PROJECT_TOKEN` ⇒ `blocked` 有效；**#197** 维持 needs-info 默认 C。
- **下一事件**：bot metrics PR 预期 `2026-10-21T04:3xZ` 再生；若与 #254 同日出现，先修 #254。

## 未决（第 98 轮刷新，2026-10-20T17:00Z）

**第 98 轮：pending 仍为零（D-001..D-020 全部生效），本轮未向用户提出任何问题。** 依据 §6.1「查得到的不问」：本轮仅做稳态复核、队列空置与流程补记，无新的产品/架构取舍。

- **无新执行轮次**：第 97 轮关闭 #251 后无待验收产出；#251 保持 `CLOSED/COMPLETED` + `status:done`，M3 保持 `closed`，`v1.3.0` 仍为 Latest（`draft=false` / `prerelease=false`）。
- **稳态全绿**：HEAD `39231f3…` 完整 SHA CI 三连 success；线上 `/` 200 + 单请求 CSP nonce 一致；看板快照 `2026/10/20 04:49:14`；dependabot / secret-scanning 开放告警均 0；唯一 CI failure 属暂缓 majors PR 分支（D-015）。
- **今日执行队列 = 0**：无新工作束，M4 继续不创建；下一预期事件为 `2026-10-21T04:3xZ`（UTC）bot metrics PR 再生。
- **人类侧事项不变**：**#101** 第 98 轮复核 `actions/secrets` 仍仅 `CODECOV_TOKEN` / `PROJECT_TOKEN` ⇒ `blocked` 有效；**#197** 维持 needs-info 默认 C。
- **流程补记**：第 97 轮漏记 `docs/WORKFLOW.md §7.4`，本轮补记；`STATE.md` / `HANDOFF.md` 待下一轮 Executor 刷新。

## 未决（第 97 轮刷新，2026-10-20）

**第 97 轮：pending 仍为零（D-001..D-020 全部生效），本轮未向用户提出任何问题。** 依据 §6.1「查得到的不问」：发版与收口全流程均在既有决策（D-002 / D-012 / D-020）授权内。

- **#251 独立验收通过并关闭，M3 稳态运营全面闭环**：PR #239（`1.3.0`）已合并，GitHub Release `v1.3.0` 与 tag `v1.3.0` 成功生成；生产 Worker 部署至 Version `35127731-f8db-4910-832a-dac8eb5ee098`，同请求 CSP nonce 与看板双向核验全绿；#251 标记 `status:done` 关闭。
- **顺手项 #253 处置完成**：metrics 数据快照已合入主干 `8d0d75a` 并已部署上线。
- **M4 暂不创建**：当前无待排期需求，避免空 Milestone 占位；常驻单（#197 / #101）按 D-020 第 3 条不计入 Milestone 的 `open` 计数。
- **人类侧事项不变**：**#101**（blocked，需人类配置 `CLOUDFLARE_API_TOKEN`，实测仍缺）；**#197**（needs-info，用户已于 2026-10-12 确认维持默认 C 手工触发）。
- **开放 PR**：仅剩 majors 2 张（#186/#209，按 D-015 暂缓）。

## 未决（第 95 轮刷新，2026-10-19）

**第 95 轮：pending 仍为零（D-001..D-020 全部生效），本轮未向用户提出任何问题。** 依据 §6.1「查得到的不问」：本轮动作全在既有决策授权内。

- **D-020 收口判据首次实际执行成功**：#249 独立验收通过并关闭（schedule run `39227547586` 四条标准全部亲跑取证）⇒ M3 `open_issues` 1→0 ⇒ Planner 于 **2026-10-19T17:24:43Z** 显式置 Milestone #2 `state=closed` ⇒ **#251 正文首行改写为 `ready`**。发版动作（合并 PR #239 + 四方核验）由 Executor 按 #251 执行，Agent 自主、不请示（D-002 / D-012 第 2 档 / D-020）。
- **M4 暂不创建（Planner 裁定）**：当前无需要承接的 ready/backlog 工作；#197（`needs-info`，默认 C）与 #101（`blocked`，待人类 Secret）为常驻/人类侧项，按 D-020 第 3 条不进入 Milestone 的 `open` 计数。待 `v1.3.0` 发版后出现真实工作束，再按其内容开新 Milestone。
- **人类侧事项不变**：**#101** 第 95 轮再次复核 `gh api repos/…/actions/secrets` 仍仅 `CODECOV_TOKEN` / `PROJECT_TOKEN` ⇒ `blocked` 有效；**#197** 维持默认 C（维持手工触发），等发版频率信号。
- **PR #239**：不再是挂起项。合并条件（M3 `open=0` + Planner 显式关闭）已满足；由 #251 承接，**勿绕过 #251 直接合并**。

## 未决（历史：第 93 轮刷新，2026-10-19）

**第 93 轮：pending 仍为零（D-001..D-020 全部生效），且本轮未向用户提出任何问题。** 依据 §6.1「查得到的不问」：稳态推进中无新的产品/架构红线取舍。

- **#249（duration-budget 定时首轮复核）已成功排障**：GitHub Actions 定时 run `39227547586`（`event=schedule`）已于 `2026-10-19T09:06:16Z` 调度并 exit 0 成功完成，外部阻塞已消除；Planner 已移去 `blocked` 标签并置回 `ready`，放入今日执行队列。
- **M3 收口与 `v1.3.0` 发版路径明晰（D-020）**：#249 完成并经 Planner 验收关闭后，M3 `open_issues` 将归零；届时由 Planner 显式关闭 M3 并解除 #251 前置（转 `ready`），自主合并 Release PR #239，全程无需打扰用户。

（历史回顾：）
**第 90 轮：pending 仍为零（D-001..D-020 全部生效）。** 以 D-020 将「Milestone 收尾」判据化，解挂 PR #239，新建 #251 承接发版动作。
（历史：）无 pending 决策（D-001..**D-019** 全部生效）。**第 87 轮未向用户提出任何新问题**：第 86 轮后无待验收项；新捕获 bot metrics PR #250 属常态处置；**braces 提问路径已彻底关闭**（#244 验收通过 ⇒ D-019 条件兑现 ⇒ D-018 的 `2026-10-31` 硬墙作废，本文件原列的 ⏰ 事项**不再存在**）。2026-10-12 用户对四个待决策项明确回复"全部默认"：#101 维持单机部署（B）、#197 维持手工触发（C）、majors 继续暂缓、Q4 维持稳态（A）——均为现状确认，无事项变化。仍开放的**人类侧事项**（非产品取舍，Agent 不可自解）：

- **#101**（`blocked`）：需人类在 Actions Secrets 配 `CLOUDFLARE_API_TOKEN`（第 60、64、66、67、70、78 轮六度 + 第 79 轮七度 + 第 82 轮八度 + 第 83/84 轮沿用 + 第 86 轮复核 + 第 87/89 轮再次 + **第 90 轮**`gh api repos/…/actions/secrets` 复核均仅 `CODECOV_TOKEN` / `PROJECT_TOKEN`；⚠️ 口径坑：`gh api actions/secrets` 不带 repo 路径会 **404**，须用 `gh api repos/<owner>/<repo>/actions/secrets`）。
- **#197**（`needs-info`，P3）：是否配 PAT/App 令牌自动化 release-please 的 PR 级 CI——属 §1.8 红线相邻（CI 改造）+ 需人类 Secret，**默认 C（不改）**，等发版频率信号成熟再评。空提交触发法已三次实证有效，手工手法目前够用，维持默认 C。
- ~~⏰ **braces 豁免到期**~~ → **已消解（第 84 轮）**：`.config/audit-allowlist.json` `entries: []`，门禁零豁免全绿，无到期日、无待问取舍。
- 📌 **PR #239（rp `release 1.3.0`，minor）**：按 **D-012 第 2 档**「minor 随 Milestone 收尾合并」**保持 open**，M3 due `2026-11-14`。非用户决策项，但需在下几轮持续防止误合。**→ 第 90 轮更新（D-020）：不再是无限期挂起。** 「收尾」已定义为 **Milestone `open_issues` 归零 + Planner 显式关闭**（`due_on` 不构成触发）；本轮已把常驻单 #197 迁出 M3 使判据可达（M3 `open=1`，仅 #249），并新建 **#251** 承接合并与四方核验（前置 = #249 验收关闭 ⇒ `open=0`，触发后 Planner 才改写为 `ready`）。**在 #251 转 ready 之前仍勿合 #239。**
- **#197 第 90 轮处置补记**：已按 **D-020 第 3 条**从 M3 迁出（`milestone=null`，实测 M3 `open` 由 2→1）。**状态不变**（仍 `needs-info` / 默认 C / P3），跟踪由本文件 + PLAN §2.3 + Issue 本体承担；迁出仅为让「Milestone 收尾」判据（D-020 第 1 条）在 M3 可达，不是放弃该议题。
