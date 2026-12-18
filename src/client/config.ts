import type { Domain } from '@node-in-layers/core'
import { LogLevelNames } from '@node-in-layers/core'
import type { OAuth2Config } from 'functional-models-orm-mcp'
import { z } from 'zod'
import type { McpAuthResolutionResult } from '../common/types.js'
import type { CliConnection, HttpConnection } from '../types.js'
import { McpClientNamespace } from '../types.js'
import type {
  ClientConfigValue,
  ClientCredentialsConfig,
  ClientLoggingConfig,
  McpAuthAdapterConfig,
  McpConnectionConfig,
} from './types.js'

const logLevelSchema = z.enum(LogLevelNames)

const domainSchema = z.custom<Domain>(
  value =>
    typeof value === 'object' &&
    value !== null &&
    typeof (value as Domain).name === 'string'
)

const httpConnectionSchema: z.ZodType<HttpConnection> = z.object({
  type: z.literal('http'),
  url: z.string(),
  headers: z.record(z.string(), z.string()).optional(),
  timeout: z.number().optional(),
  retry: z
    .object({
      attempts: z.number(),
      backoff: z.number(),
    })
    .optional(),
})

const cliConnectionSchema: z.ZodType<CliConnection> = z.object({
  type: z.literal('cli'),
  path: z.string(),
  args: z.array(z.string()).optional(),
  env: z.record(z.string(), z.string()).optional(),
  cwd: z.string().optional(),
})

const mcpConnectionSchema: z.ZodType<McpConnectionConfig> = z.object({
  connection: z.union([httpConnectionSchema, cliConnectionSchema]),
})

const loggingSchema: z.ZodType<ClientLoggingConfig> = z.object({
  requestLevel: logLevelSchema.optional(),
  responseLevel: logLevelSchema.optional(),
  errorLevel: logLevelSchema.optional(),
})

const credentialsSchema: z.ZodType<ClientCredentialsConfig> = z.object({
  apiKey: z.string().optional(),
  oauthToken: z.string().optional(),
  header: z.string().optional(),
  key: z.string().optional(),
  formatter: z
    .custom<(key: string) => string>(value => typeof value === 'function')
    .optional(),
})

const oauth2Schema: z.ZodType<OAuth2Config> = z.object({
  tokenUrl: z.string(),
  clientId: z.string(),
  clientSecret: z.string(),
  scopes: z.array(z.string()),
  extraParams: z.record(z.string(), z.any()).optional(),
})

const authAdapterSchema: z.ZodType<McpAuthAdapterConfig> = z.object({
  module: z.string().optional(),
  authFunctionName: z.string().optional(),
  fallbackAuth: z.custom<McpAuthResolutionResult>().optional(),
})

const clientConfigValueSchema: z.ZodType<ClientConfigValue> = z.object({
  domains: z.array(domainSchema),
  mcp: mcpConnectionSchema,
  version: z.string().optional(),
  logging: loggingSchema.optional(),
  credentials: credentialsSchema.optional(),
  oauth2: oauth2Schema.optional(),
  authAdapter: authAdapterSchema.optional(),
})

/**
 * Domain config schema for {@link McpClientNamespace.client}.
 * Validates the post-globals system config against {@link ClientConfig}.
 */
export const schema = z.looseObject({
  [McpClientNamespace.client]: clientConfigValueSchema,
})
