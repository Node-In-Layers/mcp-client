import merge from 'lodash/merge.js'
import {
  ConfigWith,
  CoreNamespace,
  loadSystem as loadCoreSystem,
  LogFormat,
  LogLevelNames,
} from '@node-in-layers/core'
import { McpClientNamespace } from '../types.js'
import type { Client, ClientConfig, CreateClientConfig } from './types.js'

/**
 * Creates a client, which loads the node-in-layers client/sdk, and returns only the features portion.
 */
export const createClient = async <T extends Record<string, any>>(
  config: CreateClientConfig
): Promise<Client<T>> => {
  const theConfig = merge(
    {
      systemName: config.systemName ?? 'mcp-client',
      [CoreNamespace.root]: {
        logging: {
          logLevel: LogLevelNames.info,
          logFormat: LogFormat.json,
          ignoreLayerFunctions: {
            [McpClientNamespace.client]: true,
          },
        },
        layerOrder: ['services', 'features', 'mcp'],
        modelFactory: McpClientNamespace.data,
        modelCruds: true,
        domains: config[McpClientNamespace.client].domains,
      },
    },
    config
  ) as ConfigWith<[ClientConfig]>

  const system = await loadCoreSystem({
    environment: theConfig.environment,
    config: theConfig,
  })
  // @ts-ignore
  return {
    ...system.features,
    disconnect: system.dispose,
    dispose: system.dispose,
  } as Client<T>
}
