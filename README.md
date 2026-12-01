# Ask Me — 郑栩版（AI Career Digital Twin）

郑栩的 AI Career Agent（AI 职业数字分身），面向 AI 产品招聘经理和业务面试官。项目基于 MIT 许可复用 `ZackZhang-AI/ask-me-career-agent` 的代码框架、检索与评测方法，**内容已 100% 替换为郑栩简历 v4 的真实经历与数据**。

## 核心能力

- **首页摘要与可核验项目**：集中展示郑栩的教育背景（东华大学 211 信息管理与信息系统、GPA 3.3/4.0 专业前 10%）、可到岗时间（每周 5 天、连续 6 个月、1 周内到岗），以及 aTalent IHG AI 人才匹配、电商多步决策 Agent 评测沙箱、中文帮助文档 RAG 评测、Claude Jira 提效工具等可点击验证的项目。
- **关键词召回 + Claim-Source 证据模型**：所有回答仅使用 `content/` 中已审核的公开知识（`knowledge.ts`、`qa.ts`、`stories.ts`、`sources-claims.ts`、`narrative.ts`、`agent-profile.ts`、`interview-persona.ts`），每条关键陈述均映射到可追溯的 Claim 与 Source。
- **严格事实与隐私边界**：
  - IHG 85% 业务采纳率严格按简历 v4 口径表述，并显式标注**分母口径待澄清**，不自行补造。
  - 超纲问题、隐私探针（手机号/邮箱/住址）、未公开企业机密或要求编造经历的请求一律拒答或澄清。
  - 不宣称“测试通过等于提升招聘转化率”。
- **简历占位入口**：`/resume` 默认生成并返回一个明确标注 `PLACEHOLDER / 待替换` 的单页 PDF（不含手机号与私人邮箱）；配置 `RESUME_BLOB_URL` 后可切换为 Vercel Blob 托管的正式简历。

## 本地运行

需要 Node.js 20.9 或更高版本。

```bash
npm install
cp .env.example .env.local
npm run dev
```

默认本地访问地址：`http://localhost:3000`（或通过 `npm run build` 导出静态站点到 `out/` 目录，用于 GitHub Pages 部署）。

> **静态导出与本地 Mock 模式（GitHub Pages）**：`next.config.ts` 已配置 `output: "export"`，静态部署站点（`https://kiecoo642-cpu.github.io/ask-me-zhengxu/`）完全在浏览器端运行关键词召回 + Claim-Source 本地 Mock 问答（不依赖 `/api/chat` 服务端路由），`/resume` 提供静态占位简历页与 `zhengxu-resume-placeholder.pdf` 下载入口。如需连接 DeepSeek / Gemini / OpenRouter / Groq / Together 等线上模型，可使用 `server/api/chat/route.ts` 配合服务端环境变量运行（禁止将任何 API Key 写入代码或仓库）。

## 环境变量（完整列表见 `.env.example`）

| 变量名 | 用途 | 必填 |
| --- | --- | --- |
| `AI_PROVIDER` | 模型 Provider 标识（默认 `deepseek`，可选 `gemini` / `openrouter` / `groq` / `together` / `nvidia` / `zai` / `sambanova` / `amd` / `merkium` / `hetzner` / `unorouter` / `llmkiwi` / `cheapllm` / `exaone` / `requesty` / `zro` / `aihubmix` / `freeai` / `freeapiai` / `siliconflow` / `modelscope` / `orcarouter` / `bigmodel` / `sensenova` / `plugsky` / `vikasit` / `nararouter` / `anyapi` / `routmy` / `inferbase` / `kilo` / `typhoon` / `meganova` / `bazaarlink` / `dreamprompting` / `llm7` / `llmtr` / `gizmo` / `blazeapi` / `synap` / `gonkabroker` / `moark` / `routeway` / `tokenharbor` / `nousportal` / `airforce` / `septor` / `openai` / `openai-compatible`） | 可选 |
| `AI_BASE_URL` | 自定义 OpenAI-compatible 接口地址（未设置时按 `AI_PROVIDER` 使用预设地址） | 可选 |
| `AI_API_KEY` | 通用模型 API 服务端密钥（优先读取；未设置时按 Provider 自动回退到 `DEEPSEEK_API_KEY` / `GEMINI_API_KEY` 等，禁止 `NEXT_PUBLIC_`） | 可选（启用模型问答时必填） |
| `AI_MODEL` | 主生成模型名称（未设置时按 `AI_PROVIDER` 使用默认模型） | 可选 |
| `DEEPSEEK_API_KEY` | DeepSeek 官方 API 服务端密钥（默认 Provider 兼容变量） | 可选 |
| `DEEPSEEK_BASE_URL` | DeepSeek API 地址（默认 `https://api.deepseek.com`） | 可选 |
| `AI_PRIMARY_MODEL` | 主生成与规划模型（DeepSeek 默认 `deepseek-v4-flash`） | 可选 |
| `AI_FALLBACK_MODEL` | 回退与审校模型（DeepSeek 默认 `deepseek-v4-pro`） | 可选 |
| `CHAT_DISABLED` | 紧急关闭模型问答开关（`true`/`false`） | 可选 |
| `KV_REST_API_URL` / `KV_REST_API_TOKEN` | Upstash Redis 跨实例限流（未配置时使用内存限流） | 可选 |
| `PRIVACY_HASH_SALT` | IP 与会话匿名哈希盐值 | 可选 |
| `RATE_LIMIT_PER_MINUTE` | 单 IP 每分钟请求上限（默认 `5`） | 可选 |
| `SESSION_QUESTION_LIMIT` | 单会话提问上限（默认 `20`） | 可选 |
| `DAILY_REQUEST_LIMIT` | 每日模型请求预算（默认 `200`） | 可选 |
| `DAILY_TOKEN_LIMIT` | 每日 Token 预算（默认 `300000`） | 可选 |
| `TOKEN_RESERVATION` | 单次请求预留 Token（默认 `1500`） | 可选 |
| `DATABASE_URL` | Neon Postgres 匿名质量埋点连接串 | 可选 |
| `CRON_SECRET` | 定时任务鉴权密钥 | 可选 |
| `RESUME_READ_WRITE_TOKEN` / `RESUME_STORE_ID` | Vercel Blob 读写凭证 | 可选 |
| `RESUME_BLOB_URL` | 正式简历 PDF 外部地址（未配置时 `/resume` 返回占位 PDF） | 可选 |
| `OBSIDIAN_VAULT_PATH` / `OBSIDIAN_SYNC_OUTPUT` | 仅本地 Obsidian 只读同步脚本使用 | 可选 |

### 多 Provider 配置示例（仅展示环境变量名，切勿提交真实密钥）

- **Google Gemini（OpenAI-compatible）**：`AI_PROVIDER=gemini`、`AI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai/`、`GEMINI_API_KEY=<your-key>`、`AI_MODEL=gemini-4-hydrogen`
- **OpenRouter**：`AI_PROVIDER=openrouter`、`AI_BASE_URL=https://openrouter.ai/api/v1`、`OPENROUTER_API_KEY=<your-key>`、`AI_MODEL=openrouter/free`
- **Groq**：`AI_PROVIDER=groq`、`AI_BASE_URL=https://api.groq.com/openai/v1`、`GROQ_API_KEY=<your-key>`、`AI_MODEL=openai/gpt-oss-120b`
- **Together AI**：`AI_PROVIDER=together`、`AI_BASE_URL=https://api.together.xyz/v1`、`TOGETHER_API_KEY=<your-key>`、`AI_MODEL=meta-llama/Llama-3.3-70B-Instruct-Turbo`
- **NVIDIA NIM（需用户提供 `nvapi-` 密钥）**：`AI_PROVIDER=nvidia`、`AI_BASE_URL=https://integrate.api.nvidia.com/v1`、`NVIDIA_API_KEY=<your-key>`、`AI_MODEL=nvidia/nemotron-3`
- **Z.ai GLM（免费 Flash 系列，需用户提供密钥）**：`AI_PROVIDER=zai`、`AI_BASE_URL=https://api.z.ai/api/paas/v4/`、`ZAI_API_KEY=<your-key>`、`AI_MODEL=glm-4.7-flash`
- **SambaNova Cloud**：`AI_PROVIDER=sambanova`、`AI_BASE_URL=https://api.sambanova.ai/v1`、`SAMBANOVA_API_KEY=<your-key>`、`AI_MODEL=gpt-oss-120b`（备选 `gemma-4-31B-it`；免费档已缩水至仅此 2 款，`DeepSeek-V3.1` 已移除；20 RPM / 20 RPD / 200k TPD，免绑卡）
- **AMD Token Factory（仅中国站，试用/开发用）**：`AI_PROVIDER=amd`、`AI_BASE_URL=https://developer.amd.com.cn/radeon/api/v1`、`RADEON_API_KEY=<your-key>`、`AI_MODEL=DeepSeek-V4-Flash`
- **Merkium**：`AI_PROVIDER=merkium`、`AI_BASE_URL=https://chat.merkium.nl/api/v1`、`MERKIUM_API_KEY=<your-key>`、`AI_MODEL=ganymede-1.1`（备选 `pluto-1.2-pro`）
- **Hetzner Inference API**：`AI_PROVIDER=hetzner`、`AI_BASE_URL=https://inference.hetzner.com/api/v1`、`HETZNER_API_KEY=<your-key>`、`AI_MODEL=Qwen/Qwen3.6-35B-A3B-FP8`（备选 `Qwen3.8-27B`）
- **UnoRouter**：`AI_PROVIDER=unorouter`、`AI_BASE_URL=https://api.unorouter.com/v1`、`UNOROUTER_API_KEY=<your-key>`、`AI_MODEL=gemini-3.8-flash:free`
- **LLM.kiwi**：`AI_PROVIDER=llmkiwi`、`AI_BASE_URL=https://api.llm.kiwi/v1`、`LLM_KIWI_API_KEY=<your-key>`、`AI_MODEL=auto`
- **cheapllm.shop**：`AI_PROVIDER=cheapllm`、`AI_BASE_URL=https://cheapllm.shop/v1`、`CHEAPLLM_API_KEY=<your-key>`、`AI_MODEL=deepseek-v4.1-flash-1017`
- **LG EXAONE**：`AI_PROVIDER=exaone`、`AI_BASE_URL=https://api.exaone.ai/v1`、`EXAONE_API_KEY=<your-key>`、`AI_MODEL=k-exaone_v2.5`
- **Requesty**：`AI_PROVIDER=requesty`、`AI_BASE_URL=https://router.requesty.ai/v1`、`REQUESTY_API_KEY=<your-key>`、`AI_MODEL=gemma-4-31b-it`（备选 `nemotron-3-ultra-550b-a55b`）
- **Zro (MoonMath)**：`AI_PROVIDER=zro`、`AI_BASE_URL=https://zro.moonmath.ai/v1`、`ZRO_API_KEY=<your-key>`、`AI_MODEL=deepseek-v4.1-flash`
- **AIHubMix**：`AI_PROVIDER=aihubmix`、`AI_BASE_URL=https://aihubmix.com/v1`、`AIHUBMIX_API_KEY=<your-key>`、`AI_MODEL=gpt-4.1-free`
- **Free.ai**：`AI_PROVIDER=freeai`、`AI_BASE_URL=https://api.free.ai/v1`、`FREEAI_API_KEY=<your-key>`、`AI_MODEL=qwen7b`（标准 OpenAI-compatible 接入，`/v1/chat/completions` 兼容性待实测）
- **FreeAPIAI（免密钥、免注册）**：`AI_PROVIDER=freeapiai`、`AI_BASE_URL=https://api.freeapiai.com/v1`、`AI_MODEL=free-ai`（无需注册或真实密钥，`FREEAPIAI_API_KEY` 留空时默认使用占位符 `"free"`；每 IP 1 req/s、突发 3、并发 2、每日 10,000 次或 10,000,000 tokens，UTC 00:00 重置，32K 上下文 / 单次回复上限 16K tokens，超限返回 429。**注意**：官方明确说明该模型无审核层、无 SLA 或在线率保证，且请求会保留技术记录（时间、IP、User-Agent、国家、端点、状态、用量））
- **SiliconFlow**：`AI_PROVIDER=siliconflow`、`AI_BASE_URL=https://api.siliconflow.cn/v1`、`SILICONFLOW_API_KEY=<your-key>`、`AI_MODEL=Qwen/Qwen3-8B`（备选 `deepseek-ai/DeepSeek-R1-0528-Qwen3-8B`；定价页标注 `free` 的对话模型成本为 0，官方仅公布按类别范围 Chat RPM 1,000-10,000 / TPM 50,000-5,000,000。**注意**：官方文档要求必须完成实名认证（中国大陆身份证 / 港澳台居住证或通行证 + 支付宝人脸识别）方可使用所有免费模型，且仅限中国大陆及港澳台地区使用）
- **ModelScope 魔搭 API-Inference**：`AI_PROVIDER=modelscope`、`AI_BASE_URL=https://api-inference.modelscope.cn/v1`、`MODELSCOPE_API_KEY=<your-ms-token>`、`AI_MODEL=Qwen/Qwen3.5-35B-A3B`（每日登录 200 魔粒 + 绑定阿里云 50 魔粒/天，24 小时有效；单次调用轻量 ~0.5 / 标准 ~1 / 旗舰 ~2 魔粒；模型清单随社区热度动态变化。**注意**：须绑定实名认证的阿里云账号并验证邮箱方可使用 API-Inference；官网明确免费服务无高并发或 SLA 保障、仅限非商业体验）
- **OrcaRouter**：`AI_PROVIDER=orcarouter`、`AI_BASE_URL=https://api.orcarouter.ai/v1`、`ORCAROUTER_API_KEY=<your-sk-orca-key>`、`AI_MODEL=deepseek/deepseek-v4.1-flash-free`（备选 `deepseek/deepseek-v4-flash-free`；未充值 10 RPM / 50 RPD，生涯累计付费 \$20 后 20 RPM / 800 RPD，超限返回 `429 free_quota_exhausted`。**注意**：免费包清单轮换，以官方 `/api/free-package/public` 为准；第三方称免费模型可能须绑定有历史的 GitHub 账号或任意付费后才可用，官网未写明，待用户拿 key 实测）
- **智谱 BigModel（国内版）**：`AI_PROVIDER=bigmodel`、`AI_BASE_URL=https://open.bigmodel.cn/api/paas/v4`、`BIGMODEL_API_KEY=<your-key>`、`AI_MODEL=glm-4.7-flash`（200K 上下文，输入/输出/缓存均免费、无限时限定词；备选视觉模型 `glm-4.6v-flash`（200K、输入/输出免费）及推理模型 `glm-z1-flash`（128K、官网详细定价表确认输入/输出免费）。官网详细定价表确认免费模型共 6 款（GLM-4.7-Flash、GLM-4-Flash-250414、GLM-Z1-Flash、GLM-4.6V-Flash、GLM-4V-Flash、GLM-4.1V-Thinking-Flash），主定价页 FAQ 只列 2 款，口径以详细定价表为准。**注意**：新用户另赠 2000 万 Tokens 资源包但官网未写明有效期（非永久有效）；免费模型并发/限速数字官网未公布；`GLM-4-Flash` 仅以 `GLM-4-Flash-250414` 见于定价表；BigModel 国内版与 Z.ai 国际版为不同平台，请勿混淆）
- **商汤 SenseNova Token Plan**：`AI_PROVIDER=sensenova`、`AI_BASE_URL=https://token.sensenova.cn/v1`、`SENSENOVA_API_KEY=<your-key>`、`AI_MODEL=sensenova-6.8-flash-lite`（免费档 ¥0/月，公测期“限时放量”、额度规则可调整、付费档尚未上线；额度：通用积分池滚动 5 小时 120,000 / 滚动周 1,200,000，Flash-Lite 专属池 60,000/5 小时、600,000/周；注册需手机号验证，最多 20 个 API Key。**注意**：免费档仅确认 6.8 Flash Lite 与 U1 Fast，因 U1 命名存在文档 `U1.5 Lite/Fast` 与卡片 `U1 Fast` 出入暂不作备选默认；文档“模型总览”所列 DeepSeek V4.1 Flash / GLM-5.3 / Kimi K3 未列为免费档模型，是否在免费积分池内待用户实测）
- **Plugsky**：`AI_PROVIDER=plugsky`、`AI_BASE_URL=https://api.plugsky.com/v1`、`PLUGSKY_API_KEY=<your-key>`、`AI_MODEL=plugsky-lite`（备选 `plugsky-micro`，免费档仅此 2 款自家模型；官网确认 100% OpenAI-compatible。新账号每天 100 次请求 + 50,000 tokens（滚动 5 小时窗口约 21 次/10,400 tokens）、1 并发、30 RPM、单请求输出上限 2K tokens，免绑卡；免费模型为自家小模型、能力未验证）
- **Vikasit AI**：`AI_PROVIDER=vikasit`、`AI_BASE_URL=https://api.vikasit.ai/v1`、`VIKASIT_API_KEY=<your-key>`、`AI_MODEL=vikasit-nova`（免费档仅此 1 款自家模型；官网确认 OpenAI-compatible，chat/streaming/tool calls 均支持。每天 2,000,000 tokens 免费，GitHub 登录取 key，免绑卡；官网附注免费额度可能调整；自家模型能力未验证）
- **NaraRouter**：`AI_PROVIDER=nararouter`、`AI_BASE_URL=https://router.bynara.id/v1`、`NARAROUTER_API_KEY=<your-key>`、`AI_MODEL=agnes-2.5-flash`（免费档仅此 1 款自家模型，其余 47+ 目录模型均为按量付费，不列为备选；OpenAI-compatible，另兼容 Anthropic `/v1/messages`。每天 7,000,000 tokens、15 RPM，每日 07:00 WIB（00:00 UTC）重置，免绑卡，Google 登录取 key；免费清单已缩水（2026-08 第三方实测时有 3 款，2026-11-25 官网仅剩 Agnes 2.5 Flash 1 款），自家模型能力未验证）
- **AnyAPI**：`AI_PROVIDER=anyapi`、`AI_BASE_URL=https://api.anyapi.ai/v1`、`ANYAPI_API_KEY=<your-key>`、`AI_MODEL=inclusionai/ling-3.0-flash-fin:free`（备选 `qwen/qwen3.8-27b:free`、`google/gemma-3n-4b:free`。Free \$0/month, 100,000 AnyTokens per day (platform-internal billing unit, 1 is about 1,000 tokens for most models), no card required; the full free-model list is only visible in the catalog after login; free-tier API calls are rate-limited, exact RPM is not published on the official site）
- **rout.my**：`AI_PROVIDER=routmy`、`AI_BASE_URL=https://api.rout.my/v1`、`ROUTMY_API_KEY=<your-key>`、`AI_MODEL=deepseek/deepseek-v4.1-flash-1017@free`（备选 `z-ai/glm-5.3-flash@free`。Free plan \$0 (get the key via Discord login), 650,000 tokens per day; `@free` routes do not consume quota and remain usable after quota is exhausted; the free-route list may change; keep the `@free` route suffix in model IDs exactly as given — do NOT "fix" it into a model ID without the suffix）
- **Inferbase**：`AI_PROVIDER=inferbase`、`AI_BASE_URL=https://api.inferbase.ai/v1`、`INFERBASE_API_KEY=<your-key>`、`AI_MODEL=auto`（Free plan 5,000 requests/month; free hosted inference 100/day, 10/min, \$0.50/day usage; per-request input <=8,192 tokens, output <=1,024 tokens; model output price <=\$2.00/1M; over-limit returns 402）
- **Kilo Gateway**：`AI_PROVIDER=kilo`、`AI_BASE_URL=https://api.kilo.ai/api/gateway`、`KILO_API_KEY=<optional-key>`、`AI_MODEL=kilo-auto/free`（备选 `nvidia/nemotron-3-ultra-550b-a55b:free`；`KILO_API_KEY` 可选，支持匿名使用。Anonymous 200 requests/hour per IP (free models only); free list rotates; upstream may log requests and use them to improve the service, so do not send sensitive content）
- **Typhoon (OpenTyphoon)**：`AI_PROVIDER=typhoon`、`AI_BASE_URL=https://api.opentyphoon.ai/v1`、`TYPHOON_API_KEY=<your-key>`、`AI_MODEL=typhoon-v2.5-30b-a3b-instruct`（备选 `typhoon-v2.1-12b-instruct`。Official FAQ says research showcase, free to use; Thai-language specialist, beta, no formal support, no numeric rate limit; general Q&A ability unverified）
- **MegaNova AI**：`AI_PROVIDER=meganova`、`AI_BASE_URL=https://api.meganova.ai/v1`、`MEGANOVA_API_KEY=<your-key>`、`AI_MODEL=mistralai/Mistral-Small-3.2-24B-Instruct-2506`（备选 `meganova-ai/manta-mini-1.0`。Tier 1 is 50 requests/day per model, 60 RPM, 200,000 TPM; most free models are role-play fine-tunes, terms say for evaluation/interactive use only and grant a broad license over submitted content; the only general chat model is Mistral Small 3.2）
- **BazaarLink**：`AI_PROVIDER=bazaarlink`、`AI_BASE_URL=https://api.bazaarlink.ai/v1`、`BAZAARLINK_API_KEY=<your-key>`、`AI_MODEL=qwen/qwen3.7-flash`（备选 `deepseek/deepseek-v4-flash-0731free`，另提供 `auto:free` 路由。No card required; without a card 10 RPM / 60 weighted units per day (with credit 20 RPM / 120 units), 2 concurrent, resets daily at 00:00 UTC; free list rotates; long inputs consume more weighted units）
- **DreamPrompting**：`AI_PROVIDER=dreamprompting`、`AI_BASE_URL=https://dreamprompting.com/api/v1`、`DREAMPROMPTING_API_KEY=<your-key>`、`AI_MODEL=auto`（Gateway auto-selects upstream with failover. No card required; 100 RPM per IP, per account rolling 24h 5,000 requests + 500,000 tokens; aggregates upstream free tiers, availability varies with the upstream pool）
- **LLM7.io**：`AI_PROVIDER=llm7`、`AI_BASE_URL=https://api.llm7.io/v1`、`LLM7_API_KEY=<optional-key>`、`AI_MODEL=gpt-oss:20b`（备选 `codestral-latest`；`LLM7_API_KEY` 可选，匿名使用默认 `Authorization: unused`。Only turbo-tier models are free; the site no longer publishes free-quota numbers, and the free tier may stop at any time without notice）
- **LLMTR**：`AI_PROVIDER=llmtr`、`AI_BASE_URL=https://llmtr.com/v1`、`LLMTR_API_KEY=<your-key>`、`AI_MODEL=qwen/qwen3.8-27b-free`（备选 `nvidia/nemotron-3-ultra-550b-a55b`、`nvidia/nemotron-3.5-super-vl-free`。Free tier has a daily quota (exact number is not published on the official site), new accounts have a lower quota in the first 24 hours, and free-tier content may be retained by the provider and used to improve models (third-party relay of the vendor wording)）
- **Gizmo**：`AI_PROVIDER=gizmo`、`AI_BASE_URL=https://api.gizmoplatforms.com/api/v1`、`GIZMO_API_KEY=<your-key>`、`AI_MODEL=recursive/flint-v1.0:free`（Free accounts get 1,000 free model requests per month (resets on the UTC calendar month), 20 RPM, zero-price models do not consume dollar quota, and the free model list is authoritative via `GET /api/v1/models`）
- **BlazeAPI**：`AI_PROVIDER=blazeapi`、`AI_BASE_URL=https://api.blazeapi.org/paid/v1`、`BLAZEAPI_API_KEY=<your-key>`、`AI_MODEL=free/qwen3.8-27b`（备选 `free/gpt-oss-120b`、`free/deepseek-v3.2`。Free tier 550,000 tokens per day, 10 RPM, no card binding required, email verification required; the model page also says a balance of at least 550k tokens is required to use free models, and how that relates to the daily free quota is not fully clear）
- **Synap by Linkrra**：`AI_PROVIDER=synap`、`AI_BASE_URL=https://synap402.com/v1`、`SYNAP_API_KEY=<your-key>`、`AI_MODEL=qwen3-coder-30b`（Free tier is 100,000 tokens/day for the first 7 days after Google sign-in, then 50,000/day, `qwen3-coder-30b` only, no card, provider does not train on prompts）
- **Gonka Broker**：`AI_PROVIDER=gonkabroker`、`AI_BASE_URL=https://proxy.gonkabroker.com/v1`、`GONKABROKER_API_KEY=<your-key>`、`AI_MODEL=deepseek-ai/DeepSeek-V4-Flash-0731`（Monthly free tier of at least 1M tokens of any catalog model (~1.2M tokens/month for `deepseek-ai/DeepSeek-V4-Flash-0731`, confirmed via `GET /v1/models`), renewed on the 1st of each month, no card, free tokens are spent before any paid balance）
- **Moark / 魔立方舟 (Gitee AI)**：`AI_PROVIDER=moark`、`AI_BASE_URL=https://api.moark.com/v1`、`MOARK_API_KEY=<your-key>`、`AI_MODEL=DeepSeek-R1`（100 free calls per account per day across Model Square models, Gitee account login required; `DeepSeek-R1` is the model used in the official getting-started docs example）
- **Routeway**：`AI_PROVIDER=routeway`、`AI_BASE_URL=https://api.routeway.ai/v1`、`ROUTEWAY_API_KEY=<your-key>`、`AI_MODEL=deepseek-v4.1-flash:free`（备选 `minimax-m3.1-flash:free`。Free Starter tier 200 requests/day (resets 00:00 UTC), `:free`-suffixed models only, dev/test use only, no SLA, shared low-priority queue, 1 concurrent request; official pages disagree on free RPM: rate-limits page says 5 RPM, FAQ says 20 RPM）
- **Token Harbor**：`AI_PROVIDER=tokenharbor`、`AI_BASE_URL=https://tokenharbor.ai/v1`、`TOKENHARBOR_API_KEY=<your-key>`、`AI_MODEL=deepseek-v4.1-flash:free`（备选 `mimo-v2.6-flash:free`。Free \$0/month plan, free allowance resets on a rolling 7-day period, allowance size not published, 60 RPM, free-route prompts may be retained and used for training per the provider terms）
- **Nous Portal (Nous Research)**：`AI_PROVIDER=nousportal`、`AI_BASE_URL=https://inference-api.nousresearch.com/v1`、`NOUS_PORTAL_API_KEY=<your-key>`、`AI_MODEL=stepfun/step-3.7-flash:free`（256K 上下文，多模态/推理；备选 `tencent/hy4-flash:free`（1M 上下文）。Free plan \$0, free tier 50 RPM / 500,000 TPM (per official API docs); free models are \$0/token; `upstage/solar-mini4:free` is also free but its models-API entry carries `expiration_date` 2026-12-03, so do NOT use it as default; official docs say an API key is generated after "adding credits or starting a plan" — whether a \$0 Free-plan user can get a key without a card is unconfirmed (to-be-verified by user); free-tier prompts may be used for training by default, Privacy Mode disables that）
- **Api.Airforce**：`AI_PROVIDER=airforce`、`AI_BASE_URL=https://api.airforce/v1`、`AIRFORCE_API_KEY=<your-key>`、`AI_MODEL=gpt-oss-20b`（备选 `gpt-oss-120b`；OpenAI-compatible，另兼容 Anthropic Messages。Free tier \$0, no card required, no subscription; official pages name `gpt-oss-20b`, `gpt-oss-120b`, Gemma 3 and GLM-4.7-flash as free models; the free list is curated and rotates — check the official Models page; numeric limits (1 RPM / 1,000 requests/day) are third-party reports only, not on the official site）
- **Septor Labs**：`AI_PROVIDER=septor`、`AI_BASE_URL=https://api.septorlabs.com/v1`、`SEPTOR_API_KEY=<your-key>`、`AI_MODEL=auto`（Septor 官方文档明确要求 `"use model: auto"`，具体免费模型 ID 仅在控制台目录可见，`GET /v1/models` 需鉴权。Free \$0 forever, \$1 signup credit (valid 90 days), no card required; free models 50 requests + 250,000 tokens/day; free-tier inference is routed through independent aggregators — do not send sensitive data on the free tier (official wording); no SOC 2 / ISO 27001 certification）

## 验证命令

```bash
npm test       # 运行自动化测试（含多 Provider 路由、内容校验、安全拒答、Claim-Source 引用、API 流式与路由回归）
npm run lint   # ESLint 代码规范检查
npm run build  # Next.js 生产构建与 TypeScript 类型检查
```

## 许可说明

本项目保留原仓库 MIT License 与 `Copyright (c) 2026 ZackZhang-AI` 声明，并在 `LICENSE` 中附加说明：

> 郑栩重做版，基于 MIT 许可复用结构与方法，内容已全部替换
