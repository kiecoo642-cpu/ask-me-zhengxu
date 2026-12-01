import assert from "node:assert/strict";
import test from "node:test";
import { isModelConfigured, resolveProviderConfig } from "../lib/ai-provider.ts";

test("默认 Provider 为 DeepSeek 并兼容原有环境变量", () => {
  const config = resolveProviderConfig({
    NODE_ENV: "test",
    DEEPSEEK_API_KEY: "test-deepseek-placeholder",
  });
  assert.equal(config.presetId, "deepseek");
  assert.equal(config.baseURL, "https://api.deepseek.com");
  assert.equal(config.primaryModel, "deepseek-v4-flash");
  assert.equal(config.fallbackModel, "deepseek-v4-pro");
  assert.equal(config.configured, true);
  assert.equal(isModelConfigured({ NODE_ENV: "test", DEEPSEEK_API_KEY: "test-deepseek-placeholder" }), true);
  assert.equal(isModelConfigured({ NODE_ENV: "test" }), false);
});

test("支持通过 AI_PROVIDER=gemini 与 GEMINI_API_KEY 连接 OpenAI-compatible 端点", () => {
  const config = resolveProviderConfig({
    NODE_ENV: "test",
    AI_PROVIDER: "gemini",
    GEMINI_API_KEY: "test-gemini-placeholder",
  });
  assert.equal(config.presetId, "gemini");
  assert.equal(config.baseURL, "https://generativelanguage.googleapis.com/v1beta/openai/");
  assert.equal(config.primaryModel, "gemini-4-hydrogen");
  assert.equal(config.fallbackModel, "gemini-4-hydrogen");
  assert.equal(config.configured, true);
});

test("支持 OpenRouter、Groq、Together、NVIDIA NIM、Z.ai GLM 与自定义覆盖", () => {
  const openrouter = resolveProviderConfig({
    NODE_ENV: "test",
    AI_PROVIDER: "openrouter",
    OPENROUTER_API_KEY: "test-or-placeholder",
  });
  assert.equal(openrouter.baseURL, "https://openrouter.ai/api/v1");
  assert.equal(openrouter.primaryModel, "openrouter/free");
  assert.equal(openrouter.configured, true);

  const groq = resolveProviderConfig({
    NODE_ENV: "test",
    AI_PROVIDER: "groq",
    GROQ_API_KEY: "test-groq-placeholder",
  });
  assert.equal(groq.baseURL, "https://api.groq.com/openai/v1");
  assert.equal(groq.primaryModel, "openai/gpt-oss-120b");
  assert.equal(groq.configured, true);

  const together = resolveProviderConfig({
    NODE_ENV: "test",
    AI_PROVIDER: "together",
    TOGETHER_API_KEY: "test-together-placeholder",
  });
  assert.equal(together.baseURL, "https://api.together.xyz/v1");
  assert.equal(together.configured, true);

  const nvidia = resolveProviderConfig({
    NODE_ENV: "test",
    AI_PROVIDER: "nvidia",
    NVIDIA_API_KEY: "test-nvidia-placeholder",
  });
  assert.equal(nvidia.baseURL, "https://integrate.api.nvidia.com/v1");
  assert.equal(nvidia.primaryModel, "nvidia/nemotron-3");
  assert.equal(nvidia.configured, true);

  const zai = resolveProviderConfig({
    NODE_ENV: "test",
    AI_PROVIDER: "zai",
    ZAI_API_KEY: "test-zai-placeholder",
  });
  assert.equal(zai.baseURL, "https://api.z.ai/api/paas/v4/");
  assert.equal(zai.primaryModel, "glm-4.7-flash");
  assert.equal(zai.configured, true);

  const custom = resolveProviderConfig({
    NODE_ENV: "test",
    AI_PROVIDER: "openai-compatible",
    AI_BASE_URL: "https://custom.example.com/v1",
    AI_API_KEY: "test-custom-placeholder",
    AI_MODEL: "custom-model-v1",
  });
  assert.equal(custom.baseURL, "https://custom.example.com/v1");
  assert.equal(custom.primaryModel, "custom-model-v1");
  assert.equal(custom.fallbackModel, "custom-model-v1");
  assert.equal(custom.configured, true);
});

test("支持 2026-11-17 新增的免费 OpenAI-compatible Provider 预设且默认未激活", () => {
  const cases = [
    { id: "sambanova", keyEnv: "SAMBANOVA_API_KEY", baseURL: "https://api.sambanova.ai/v1", primary: "gpt-oss-120b", fallback: "gemma-4-31B-it" },
    { id: "amd", keyEnv: "RADEON_API_KEY", baseURL: "https://developer.amd.com.cn/radeon/api/v1", primary: "DeepSeek-V4-Flash", fallback: "DeepSeek-V4.1-Flash" },
    { id: "merkium", keyEnv: "MERKIUM_API_KEY", baseURL: "https://chat.merkium.nl/api/v1", primary: "ganymede-1.1", fallback: "pluto-1.2-pro" },
    { id: "hetzner", keyEnv: "HETZNER_API_KEY", baseURL: "https://inference.hetzner.com/api/v1", primary: "Qwen/Qwen3.6-35B-A3B-FP8", fallback: "Qwen3.8-27B" },
    { id: "unorouter", keyEnv: "UNOROUTER_API_KEY", baseURL: "https://api.unorouter.com/v1", primary: "gemini-3.8-flash:free", fallback: "gemini-3.8-flash:free" },
    { id: "llmkiwi", keyEnv: "LLM_KIWI_API_KEY", baseURL: "https://api.llm.kiwi/v1", primary: "auto", fallback: "auto" },
    { id: "cheapllm", keyEnv: "CHEAPLLM_API_KEY", baseURL: "https://cheapllm.shop/v1", primary: "deepseek-v4.1-flash-1017", fallback: "deepseek-v4.1-flash-1017" },
  ] as const;

  for (const item of cases) {
    const unconfigured = resolveProviderConfig({ NODE_ENV: "test", AI_PROVIDER: item.id });
    assert.equal(unconfigured.configured, false);

    const configured = resolveProviderConfig({
      NODE_ENV: "test",
      AI_PROVIDER: item.id,
      [item.keyEnv]: "test-placeholder-key",
    });
    assert.equal(configured.presetId, item.id);
    assert.equal(configured.baseURL, item.baseURL);
    assert.equal(configured.primaryModel, item.primary);
    assert.equal(configured.fallbackModel, item.fallback);
    assert.equal(configured.configured, true);
  }
});

test("支持 2026-11-18 新增的 3 个免费 OpenAI-compatible Provider 预设且默认未激活", () => {
  const cases = [
    { id: "exaone", keyEnv: "EXAONE_API_KEY", baseURL: "https://api.exaone.ai/v1", primary: "k-exaone_v2.5", fallback: "k-exaone_v2.5" },
    { id: "requesty", keyEnv: "REQUESTY_API_KEY", baseURL: "https://router.requesty.ai/v1", primary: "gemma-4-31b-it", fallback: "nemotron-3-ultra-550b-a55b" },
    { id: "zro", keyEnv: "ZRO_API_KEY", baseURL: "https://zro.moonmath.ai/v1", primary: "deepseek-v4.1-flash", fallback: "deepseek-v4.1-flash" },
  ] as const;

  for (const item of cases) {
    const unconfigured = resolveProviderConfig({ NODE_ENV: "test", AI_PROVIDER: item.id });
    assert.equal(unconfigured.configured, false);

    const configured = resolveProviderConfig({
      NODE_ENV: "test",
      AI_PROVIDER: item.id,
      [item.keyEnv]: "test-placeholder-key",
    });
    assert.equal(configured.presetId, item.id);
    assert.equal(configured.baseURL, item.baseURL);
    assert.equal(configured.primaryModel, item.primary);
    assert.equal(configured.fallbackModel, item.fallback);
    assert.equal(configured.configured, true);
  }
});

test("支持 2026-11-18 晚间新增的 AIHubMix 与 Free.ai 预设且默认未激活", () => {
  const cases = [
    { id: "aihubmix", keyEnv: "AIHUBMIX_API_KEY", baseURL: "https://aihubmix.com/v1", primary: "gpt-4.1-free", fallback: "gpt-4.1-free" },
    { id: "freeai", keyEnv: "FREEAI_API_KEY", baseURL: "https://api.free.ai/v1", primary: "qwen7b", fallback: "qwen7b" },
  ] as const;

  for (const item of cases) {
    const unconfigured = resolveProviderConfig({ NODE_ENV: "test", AI_PROVIDER: item.id });
    assert.equal(unconfigured.configured, false);

    const configured = resolveProviderConfig({
      NODE_ENV: "test",
      AI_PROVIDER: item.id,
      [item.keyEnv]: "test-placeholder-key",
    });
    assert.equal(configured.presetId, item.id);
    assert.equal(configured.baseURL, item.baseURL);
    assert.equal(configured.primaryModel, item.primary);
    assert.equal(configured.fallbackModel, item.fallback);
    assert.equal(configured.configured, true);
  }

  const aliasFreeAi = resolveProviderConfig({
    NODE_ENV: "test",
    AI_PROVIDER: "free.ai",
    FREEAI_API_KEY: "test-placeholder-key",
  });
  assert.equal(aliasFreeAi.presetId, "freeai");
  assert.equal(aliasFreeAi.configured, true);
});

test("支持 2026-11-20 新增的 FreeAPIAI（免密钥）与 SiliconFlow 预设且默认未激活", () => {
  // FreeAPIAI: no key or registration required; defaults to placeholder "free" when SDK needs a non-empty key
  const freeApiAiDefault = resolveProviderConfig({ NODE_ENV: "test", AI_PROVIDER: "freeapiai" });
  assert.equal(freeApiAiDefault.presetId, "freeapiai");
  assert.equal(freeApiAiDefault.baseURL, "https://api.freeapiai.com/v1");
  assert.equal(freeApiAiDefault.primaryModel, "free-ai");
  assert.equal(freeApiAiDefault.fallbackModel, "free-ai");
  assert.equal(freeApiAiDefault.apiKey, "free");
  assert.equal(freeApiAiDefault.configured, true);

  const freeApiAiCustomKey = resolveProviderConfig({
    NODE_ENV: "test",
    AI_PROVIDER: "freeapiai",
    FREEAPIAI_API_KEY: "custom-placeholder",
  });
  assert.equal(freeApiAiCustomKey.apiKey, "custom-placeholder");

  // SiliconFlow: requires user-provided SILICONFLOW_API_KEY (and real-name verification)
  const siliconUnconfigured = resolveProviderConfig({ NODE_ENV: "test", AI_PROVIDER: "siliconflow" });
  assert.equal(siliconUnconfigured.configured, false);

  const siliconConfigured = resolveProviderConfig({
    NODE_ENV: "test",
    AI_PROVIDER: "siliconflow",
    SILICONFLOW_API_KEY: "test-placeholder-key",
  });
  assert.equal(siliconConfigured.presetId, "siliconflow");
  assert.equal(siliconConfigured.baseURL, "https://api.siliconflow.cn/v1");
  assert.equal(siliconConfigured.primaryModel, "Qwen/Qwen3-8B");
  assert.equal(siliconConfigured.fallbackModel, "deepseek-ai/DeepSeek-R1-0528-Qwen3-8B");
  assert.equal(siliconConfigured.configured, true);
});

test("支持 2026-11-22 新增的 ModelScope 与 OrcaRouter 预设且默认未激活", () => {
  const cases = [
    { id: "modelscope", keyEnv: "MODELSCOPE_API_KEY", baseURL: "https://api-inference.modelscope.cn/v1", primary: "Qwen/Qwen3.5-35B-A3B", fallback: "Qwen/Qwen3.5-35B-A3B" },
    { id: "orcarouter", keyEnv: "ORCAROUTER_API_KEY", baseURL: "https://api.orcarouter.ai/v1", primary: "deepseek/deepseek-v4.1-flash-free", fallback: "deepseek/deepseek-v4-flash-free" },
  ] as const;

  for (const item of cases) {
    const unconfigured = resolveProviderConfig({ NODE_ENV: "test", AI_PROVIDER: item.id });
    assert.equal(unconfigured.configured, false);

    const configured = resolveProviderConfig({
      NODE_ENV: "test",
      AI_PROVIDER: item.id,
      [item.keyEnv]: "test-placeholder-key",
    });
    assert.equal(configured.presetId, item.id);
    assert.equal(configured.baseURL, item.baseURL);
    assert.equal(configured.primaryModel, item.primary);
    assert.equal(configured.fallbackModel, item.fallback);
    assert.equal(configured.configured, true);
  }
});

test("支持新增的 智谱 BigModel 与 商汤 SenseNova Token Plan 预设且默认未激活", () => {
  const cases = [
    { id: "bigmodel", keyEnv: "BIGMODEL_API_KEY", baseURL: "https://open.bigmodel.cn/api/paas/v4", primary: "glm-4.7-flash", fallback: "glm-4.6v-flash" },
    { id: "sensenova", keyEnv: "SENSENOVA_API_KEY", baseURL: "https://token.sensenova.cn/v1", primary: "sensenova-6.8-flash-lite", fallback: "sensenova-6.8-flash-lite" },
  ] as const;

  for (const item of cases) {
    const unconfigured = resolveProviderConfig({ NODE_ENV: "test", AI_PROVIDER: item.id });
    assert.equal(unconfigured.configured, false);

    const configured = resolveProviderConfig({
      NODE_ENV: "test",
      AI_PROVIDER: item.id,
      [item.keyEnv]: "test-placeholder-key",
    });
    assert.equal(configured.presetId, item.id);
    assert.equal(configured.baseURL, item.baseURL);
    assert.equal(configured.primaryModel, item.primary);
    assert.equal(configured.fallbackModel, item.fallback);
    assert.equal(configured.configured, true);
  }
});

test("支持 2026-11-25 新增的 Plugsky、Vikasit AI 与 NaraRouter 预设且默认未激活", () => {
  const cases = [
    { id: "plugsky", keyEnv: "PLUGSKY_API_KEY", baseURL: "https://api.plugsky.com/v1", primary: "plugsky-lite", fallback: "plugsky-micro" },
    { id: "vikasit", keyEnv: "VIKASIT_API_KEY", baseURL: "https://api.vikasit.ai/v1", primary: "vikasit-nova", fallback: "vikasit-nova" },
    { id: "nararouter", keyEnv: "NARAROUTER_API_KEY", baseURL: "https://router.bynara.id/v1", primary: "agnes-2.5-flash", fallback: "agnes-2.5-flash" },
  ] as const;

  for (const item of cases) {
    const unconfigured = resolveProviderConfig({ NODE_ENV: "test", AI_PROVIDER: item.id });
    assert.equal(unconfigured.configured, false);

    const configured = resolveProviderConfig({
      NODE_ENV: "test",
      AI_PROVIDER: item.id,
      [item.keyEnv]: "test-placeholder-key",
    });
    assert.equal(configured.presetId, item.id);
    assert.equal(configured.baseURL, item.baseURL);
    assert.equal(configured.primaryModel, item.primary);
    assert.equal(configured.fallbackModel, item.fallback);
    assert.equal(configured.configured, true);
  }
});

test("支持 2026-11-26 新增的 AnyAPI 预设且默认未激活", () => {
  const unconfigured = resolveProviderConfig({ NODE_ENV: "test", AI_PROVIDER: "anyapi" });
  assert.equal(unconfigured.configured, false);

  const configured = resolveProviderConfig({
    NODE_ENV: "test",
    AI_PROVIDER: "anyapi",
    ANYAPI_API_KEY: "test-placeholder-key",
  });
  assert.equal(configured.presetId, "anyapi");
  assert.equal(configured.baseURL, "https://api.anyapi.ai/v1");
  assert.equal(configured.primaryModel, "inclusionai/ling-3.0-flash-fin:free");
  assert.equal(configured.fallbackModel, "qwen/qwen3.8-27b:free");
  assert.equal(configured.configured, true);
});

test("支持 2026-11-26 新增的 rout.my 预设且保留 @free 模型后缀", () => {
  const unconfigured = resolveProviderConfig({ NODE_ENV: "test", AI_PROVIDER: "routmy" });
  assert.equal(unconfigured.configured, false);

  const configured = resolveProviderConfig({
    NODE_ENV: "test",
    AI_PROVIDER: "routmy",
    ROUTMY_API_KEY: "test-placeholder-key",
  });
  assert.equal(configured.presetId, "routmy");
  assert.equal(configured.baseURL, "https://api.rout.my/v1");
  assert.equal(configured.primaryModel, "deepseek/deepseek-v4.1-flash-1017@free");
  assert.equal(configured.fallbackModel, "z-ai/glm-5.3-flash@free");
  assert.equal(configured.configured, true);

  const aliasConfigured = resolveProviderConfig({
    NODE_ENV: "test",
    AI_PROVIDER: "rout.my",
    ROUTMY_API_KEY: "test-placeholder-key",
  });
  assert.equal(aliasConfigured.presetId, "routmy");
  assert.equal(aliasConfigured.configured, true);
});

test("支持 2026-11-27/28 新增的 Inferbase、Typhoon、MegaNova、BazaarLink 与 DreamPrompting 预设且默认未激活", () => {
  const cases = [
    { id: "inferbase", keyEnv: "INFERBASE_API_KEY", baseURL: "https://api.inferbase.ai/v1", primary: "auto", fallback: "auto" },
    { id: "typhoon", keyEnv: "TYPHOON_API_KEY", baseURL: "https://api.opentyphoon.ai/v1", primary: "typhoon-v2.5-30b-a3b-instruct", fallback: "typhoon-v2.1-12b-instruct" },
    { id: "meganova", keyEnv: "MEGANOVA_API_KEY", baseURL: "https://api.meganova.ai/v1", primary: "mistralai/Mistral-Small-3.2-24B-Instruct-2506", fallback: "meganova-ai/manta-mini-1.0" },
    { id: "bazaarlink", keyEnv: "BAZAARLINK_API_KEY", baseURL: "https://api.bazaarlink.ai/v1", primary: "qwen/qwen3.7-flash", fallback: "deepseek/deepseek-v4-flash-0731free" },
    { id: "dreamprompting", keyEnv: "DREAMPROMPTING_API_KEY", baseURL: "https://dreamprompting.com/api/v1", primary: "auto", fallback: "auto" },
  ] as const;

  for (const item of cases) {
    const unconfigured = resolveProviderConfig({ NODE_ENV: "test", AI_PROVIDER: item.id });
    assert.equal(unconfigured.configured, false);

    const configured = resolveProviderConfig({
      NODE_ENV: "test",
      AI_PROVIDER: item.id,
      [item.keyEnv]: "test-placeholder-key",
    });
    assert.equal(configured.presetId, item.id);
    assert.equal(configured.baseURL, item.baseURL);
    assert.equal(configured.primaryModel, item.primary);
    assert.equal(configured.fallbackModel, item.fallback);
    assert.equal(configured.configured, true);
  }
});

test("支持 2026-11-27/28 新增的可选密钥 Provider（Kilo Gateway 与 LLM7.io）", () => {
  const kiloAnon = resolveProviderConfig({ NODE_ENV: "test", AI_PROVIDER: "kilo" });
  assert.equal(kiloAnon.presetId, "kilo");
  assert.equal(kiloAnon.baseURL, "https://api.kilo.ai/api/gateway");
  assert.equal(kiloAnon.primaryModel, "kilo-auto/free");
  assert.equal(kiloAnon.fallbackModel, "nvidia/nemotron-3-ultra-550b-a55b:free");
  assert.equal(kiloAnon.apiKey, "anonymous");
  assert.equal(kiloAnon.configured, true);

  const kiloWithKey = resolveProviderConfig({
    NODE_ENV: "test",
    AI_PROVIDER: "kilo-gateway",
    KILO_API_KEY: "test-kilo-key",
  });
  assert.equal(kiloWithKey.presetId, "kilo");
  assert.equal(kiloWithKey.apiKey, "test-kilo-key");

  const llm7Anon = resolveProviderConfig({ NODE_ENV: "test", AI_PROVIDER: "llm7" });
  assert.equal(llm7Anon.presetId, "llm7");
  assert.equal(llm7Anon.baseURL, "https://api.llm7.io/v1");
  assert.equal(llm7Anon.primaryModel, "gpt-oss:20b");
  assert.equal(llm7Anon.fallbackModel, "codestral-latest");
  assert.equal(llm7Anon.apiKey, "unused");
  assert.equal(llm7Anon.configured, true);

  const llm7WithKey = resolveProviderConfig({
    NODE_ENV: "test",
    AI_PROVIDER: "llm7.io",
    LLM7_API_KEY: "test-llm7-key",
  });
  assert.equal(llm7WithKey.presetId, "llm7");
  assert.equal(llm7WithKey.apiKey, "test-llm7-key");
});

test("支持 2026-11-29 新增的 LLMTR、Gizmo 与 BlazeAPI 预设且默认未激活", () => {
  const cases = [
    { id: "llmtr", keyEnv: "LLMTR_API_KEY", baseURL: "https://llmtr.com/v1", primary: "qwen/qwen3.8-27b-free", fallback: "nvidia/nemotron-3-ultra-550b-a55b" },
    { id: "gizmo", keyEnv: "GIZMO_API_KEY", baseURL: "https://api.gizmoplatforms.com/api/v1", primary: "recursive/flint-v1.0:free", fallback: "recursive/flint-v1.0:free" },
    { id: "blazeapi", keyEnv: "BLAZEAPI_API_KEY", baseURL: "https://api.blazeapi.org/paid/v1", primary: "free/qwen3.8-27b", fallback: "free/gpt-oss-120b" },
  ] as const;

  for (const item of cases) {
    const unconfigured = resolveProviderConfig({ NODE_ENV: "test", AI_PROVIDER: item.id });
    assert.equal(unconfigured.configured, false);

    const configured = resolveProviderConfig({
      NODE_ENV: "test",
      AI_PROVIDER: item.id,
      [item.keyEnv]: "test-placeholder-key",
    });
    assert.equal(configured.presetId, item.id);
    assert.equal(configured.baseURL, item.baseURL);
    assert.equal(configured.primaryModel, item.primary);
    assert.equal(configured.fallbackModel, item.fallback);
    assert.equal(configured.configured, true);
  }
});

test("支持 2026-11-30 新增的 Synap、Gonka Broker、Moark、Routeway 与 Token Harbor 预设且默认未激活", () => {
  const cases = [
    { id: "synap", keyEnv: "SYNAP_API_KEY", baseURL: "https://synap402.com/v1", primary: "qwen3-coder-30b", fallback: "qwen3-coder-30b" },
    { id: "gonkabroker", keyEnv: "GONKABROKER_API_KEY", baseURL: "https://proxy.gonkabroker.com/v1", primary: "deepseek-ai/DeepSeek-V4-Flash-0731", fallback: "deepseek-ai/DeepSeek-V4-Flash-0731" },
    { id: "moark", keyEnv: "MOARK_API_KEY", baseURL: "https://api.moark.com/v1", primary: "DeepSeek-R1", fallback: "DeepSeek-R1" },
    { id: "routeway", keyEnv: "ROUTEWAY_API_KEY", baseURL: "https://api.routeway.ai/v1", primary: "deepseek-v4.1-flash:free", fallback: "minimax-m3.1-flash:free" },
    { id: "tokenharbor", keyEnv: "TOKENHARBOR_API_KEY", baseURL: "https://tokenharbor.ai/v1", primary: "deepseek-v4.1-flash:free", fallback: "mimo-v2.6-flash:free" },
  ] as const;

  for (const item of cases) {
    const unconfigured = resolveProviderConfig({ NODE_ENV: "test", AI_PROVIDER: item.id });
    assert.equal(unconfigured.configured, false);

    const configured = resolveProviderConfig({
      NODE_ENV: "test",
      AI_PROVIDER: item.id,
      [item.keyEnv]: "test-placeholder-key",
    });
    assert.equal(configured.presetId, item.id);
    assert.equal(configured.baseURL, item.baseURL);
    assert.equal(configured.primaryModel, item.primary);
    assert.equal(configured.fallbackModel, item.fallback);
    assert.equal(configured.configured, true);
  }
});

test("支持 2026-12-01 新增的 Nous Portal、Api.Airforce 与 Septor Labs 预设且默认未激活", () => {
  const cases = [
    { id: "nousportal", keyEnv: "NOUS_PORTAL_API_KEY", baseURL: "https://inference-api.nousresearch.com/v1", primary: "stepfun/step-3.7-flash:free", fallback: "tencent/hy4-flash:free" },
    { id: "airforce", keyEnv: "AIRFORCE_API_KEY", baseURL: "https://api.airforce/v1", primary: "gpt-oss-20b", fallback: "gpt-oss-120b" },
    { id: "septor", keyEnv: "SEPTOR_API_KEY", baseURL: "https://api.septorlabs.com/v1", primary: "auto", fallback: "auto" },
  ] as const;

  for (const item of cases) {
    const unconfigured = resolveProviderConfig({ NODE_ENV: "test", AI_PROVIDER: item.id });
    assert.equal(unconfigured.configured, false);

    const configured = resolveProviderConfig({
      NODE_ENV: "test",
      AI_PROVIDER: item.id,
      [item.keyEnv]: "test-placeholder-key",
    });
    assert.equal(configured.presetId, item.id);
    assert.equal(configured.baseURL, item.baseURL);
    assert.equal(configured.primaryModel, item.primary);
    assert.equal(configured.fallbackModel, item.fallback);
    assert.equal(configured.configured, true);
  }
});










