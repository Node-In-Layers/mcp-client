import type { Domain, LogLevelNames } from '@node-in-layers/core'
import type {
  OAuth2Config,
  DatastoreProviderConfig,
} from 'functional-models-orm-mcp'
import type { McpAuthResolutionResult } from '../common/types.js'
import { McpClientNamespace } from '../types.js'

export type ClientFeatures<T extends Record<string, any>> = T

/**
 * The client, which is organized by a number of domains to functions.
 */
export type Client<T extends Record<string, any>> = ClientFeatures<T> & {
  connect: () => Promise<void>
  disconnect: () => Promise<void>
  dispose: () => Promise<void>
}

export type McpConnectionConfig = Readonly<{
  connection: DatastoreProviderConfig['connection']
}>

export type McpAuthAdapterConfig = Readonly<{
  /**
   * Namespace of the loaded domain that provides mcp auth functions.
   * Example: "@node-in-layers/auth/client"
   * If omitted, falls back to the client namespace.
   */
  module?: string
  /**
   * The auth function name on the resolved services.
   * Defaults to getAuth.
   */
  authFunctionName?: string
  /**
   * Optional static fallback if external adapter returns undefined.
   */
  fallbackAuth?: McpAuthResolutionResult
}>

export type ClientLoggingConfig = Readonly<{
  requestLevel?: LogLevelNames
  responseLevel?: LogLevelNames
  errorLevel?: LogLevelNames
}>

export type ClientCredentialsConfig = DatastoreProviderConfig['credentials'] &
  Readonly<{
    header?: string
    key?: string
    formatter?: (key: string) => string
  }>

/**
 * Inner config under {@link McpClientNamespace.client}.
 */
export type ClientConfigValue = Readonly<{
  domains: readonly Domain[]
  mcp: McpConnectionConfig
  version?: string
  logging?: ClientLoggingConfig
  credentials?: ClientCredentialsConfig
  oauth2?: OAuth2Config
  authAdapter?: McpAuthAdapterConfig
}>

/**
 * Client domain config slice. Compose with ConfigWith<[ClientConfig]>.
 */
export type ClientConfig = Readonly<{
  [McpClientNamespace.client]: ClientConfigValue
}>

/**
 * Bootstrap input for {@link createClient}.
 * Requires the client slice plus `environment` (core defaults are merged in).
 */
export type CreateClientConfig = ClientConfig &
  Readonly<{
    environment: string
    systemName?: string
  }>

export type ClientEntries = Readonly<{
  createClient: <T extends Record<string, any>>(
    config: CreateClientConfig
  ) => Promise<Client<T>>
}>

export type ClientEntriesLayer = Readonly<{
  [McpClientNamespace.client]: ClientEntries
}>
