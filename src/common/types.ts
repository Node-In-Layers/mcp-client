import {
  AnnotatedFunctionProps,
  CrossLayerProps,
  NilAnnotatedFunction,
  NilFunctionReturn,
} from '@node-in-layers/core'
import type { JsonAble, JsonObj } from 'functional-models'
import type { McpClientLike } from 'functional-models-orm-mcp'

export enum HttpMethod {
  get = 'get',
  post = 'post',
  put = 'put',
  delete = 'delete',
  patch = 'patch',
}

export type HttpClientInputs = {
  method: HttpMethod
  url: string
  data?: object
  headers?: object
}

export type HttpClient = <T>(inputs: HttpClientInputs) => Promise<T>

export type OAuth2Manager = {
  getAccessToken: () => Promise<string>
  handle401AndRetry: <T>(fn: () => Promise<T>) => Promise<T>
}

export type McpAuthResolutionResult = Readonly<{
  key: string
  header?: string
  formatter?: (key: string) => string
}>

export type McpExternalAuthServices = Readonly<{
  getAuth: (
    crossLayerProps?: CrossLayerProps
  ) => Promise<McpAuthResolutionResult | undefined>
}>

export type McpExternalAuthFeatures = Readonly<{
  getAuth: (
    crossLayerProps?: CrossLayerProps
  ) => Promise<McpAuthResolutionResult | undefined>
}>

export type McpServices = Readonly<{
  callTool: McpClientLike['callTool']
  disconnect: () => Promise<void>
  executeMcpFeature: <TInput extends JsonObj, TOutput extends JsonObj | void>(
    annotationProps: AnnotatedFunctionProps<TInput, TOutput>,
    input: TInput,
    crossLayerProps?: CrossLayerProps
  ) => NilFunctionReturn<TOutput>
  executeTool: <
    TOutput extends JsonAble | void = JsonAble,
    TInput extends Record<string, JsonAble> = Record<string, JsonAble>,
  >(
    toolName: string,
    input: TInput,
    id?: string,
    crossLayerProps?: CrossLayerProps
  ) => Promise<TOutput>
  createMcpFeature: <TProps extends JsonObj, TOutput extends JsonObj | void>(
    annotationProps: AnnotatedFunctionProps<TProps, TOutput>
  ) => NilAnnotatedFunction<TProps, TOutput>
}>
