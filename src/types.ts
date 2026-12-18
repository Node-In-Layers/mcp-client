export type CliConnection = Readonly<{
  type: 'cli'
  path: string
  args?: string[]
  env?: Record<string, string>
  cwd?: string
}>

export type HttpConnection = Readonly<{
  type: 'http'
  url: string
  headers?: Readonly<Record<string, string>>
  timeout?: number
  retry?: Readonly<{
    attempts: number
    backoff: number
  }>
}>

export enum McpClientNamespace {
  client = '@node-in-layers/mcp-client/client',
  mcp = '@node-in-layers/mcp-client/mcp',
  data = '@node-in-layers/mcp-client/data',
}
