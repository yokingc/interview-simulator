// ============================================================
// API Provider 配置
//
// 两个 provider 均使用 Anthropic 兼容格式（Claude API）：
// - primary：sssaicode 代理 → claude-sonnet-4-6
// - fallback：小米 mimo 代理 → mimo-v2.5-pro
//
// 通过 ACTIVE_PROVIDER 环境变量切换：primary / fallback
// ============================================================

import Anthropic from '@anthropic-ai/sdk';

export type ProviderType = 'primary' | 'fallback';

export interface ProviderConfig {
  apiKey: string;
  baseURL: string;
  model: string;
}

const providers: Record<ProviderType, ProviderConfig> = {
  primary: {
    apiKey: process.env.PRIMARY_API_KEY || '',
    baseURL: process.env.PRIMARY_BASE_URL || '',
    model: process.env.PRIMARY_MODEL || 'claude-sonnet-4-6',
  },
  fallback: {
    apiKey: process.env.FALLBACK_API_KEY || '',
    baseURL: process.env.FALLBACK_BASE_URL || '',
    model: process.env.FALLBACK_MODEL || 'mimo-v2.5-pro',
  },
};

export function getActiveProvider(): ProviderConfig {
  const active = (process.env.ACTIVE_PROVIDER || 'primary') as ProviderType;
  return providers[active] || providers.primary;
}

export function createClient(config: ProviderConfig): Anthropic {
  return new Anthropic({
    apiKey: 'placeholder', // SDK requires a value, but we override with Bearer token
    baseURL: config.baseURL || undefined,
    defaultHeaders: {
      'Authorization': `Bearer ${config.apiKey}`,
      'x-api-key': config.apiKey,
    },
  });
}
