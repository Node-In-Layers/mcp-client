import {
  ConfigWith,
  GetModelPropsFunc,
  ServicesContext,
} from '@node-in-layers/core/index.js'
import { createOrm, ModelInstanceFetcher } from 'functional-models'
import {
  datastoreProvider as mcpDatastoreProvider,
  DatastoreProviderConfig,
} from 'functional-models-orm-mcp'
import { memoizeValueSync } from '@node-in-layers/core/utils.js'
import type { ClientConfig, ClientConfigValue } from '../client/types.js'
import type { McpServices } from '../common/types.js'
import { McpClientNamespace } from '../types.js'
import { McpClientServices } from './types.js'

const _getDatastoreProviderConfig = (
  config: ClientConfigValue
): DatastoreProviderConfig => {
  const datastoreConfig: DatastoreProviderConfig = {
    connection: config.mcp.connection,
    credentials: config.credentials,
    oauth2: config.oauth2,
  }
  return datastoreConfig
}

const create = (): McpClientServices => {
  const getDatastoreProvider = memoizeValueSync(
    (context: ServicesContext<ConfigWith<[ClientConfig]>>) => {
      const mcpServices = context.services?.getServices(
        McpClientNamespace.mcp
      ) as McpServices | undefined
      if (mcpServices?.callTool) {
        return mcpDatastoreProvider({
          mcpClient: {
            callTool: params => mcpServices.callTool(params),
          },
        })
      }
      const config: DatastoreProviderConfig = _getDatastoreProviderConfig(
        context.config[McpClientNamespace.client]
      )
      return mcpDatastoreProvider(config)
    }
  )

  const getModelProps: GetModelPropsFunc = <
    TModelOverrides extends object = object,
    TModelInstanceOverrides extends object = object,
  >(
    context: ServicesContext
  ) => {
    const myContext = context as ServicesContext<ConfigWith<[ClientConfig]>>
    const datastoreProvider = getDatastoreProvider(myContext)

    const orm = createOrm({
      datastoreAdapter: datastoreProvider,
    })

    return {
      Model: orm.Model,
      fetcher: orm.fetcher as ModelInstanceFetcher<
        TModelOverrides,
        TModelInstanceOverrides
      >,
    }
  }
  return {
    getModelProps,
  }
}

export { create }
