import { assert } from 'chai'
import { describe, it } from 'mocha'
import { schema } from '../../../src/client/config.js'
import { McpClientNamespace } from '../../../src/types.js'

describe('/src/client/config.ts', () => {
  describe('#schema', () => {
    it('should accept a valid http client config slice', () => {
      const input = {
        systemName: 'my-system',
        environment: 'test',
        [McpClientNamespace.client]: {
          domains: [{ name: 'demo' }],
          mcp: {
            connection: {
              type: 'http',
              url: 'https://mcp.example.com',
            },
          },
          credentials: {
            key: 'token',
            header: 'Authorization',
            formatter: (key: string) => `Bearer ${key}`,
          },
        },
      }
      const actual = schema.safeParse(input)
      assert.isTrue(actual.success)
    })
    it('should accept a cli connection', () => {
      const input = {
        systemName: 'my-system',
        environment: 'test',
        [McpClientNamespace.client]: {
          domains: [],
          mcp: {
            connection: {
              type: 'cli',
              path: './server',
              args: ['--stdio'],
            },
          },
        },
      }
      const actual = schema.safeParse(input)
      assert.isTrue(actual.success)
    })
    it('should reject when mcp.connection is missing', () => {
      const input = {
        systemName: 'my-system',
        environment: 'test',
        [McpClientNamespace.client]: {
          domains: [],
          mcp: {},
        },
      }
      const actual = schema.safeParse(input)
      assert.isFalse(actual.success)
    })
    it('should reject when the client slice is missing', () => {
      const input = {
        systemName: 'my-system',
        environment: 'test',
      }
      const actual = schema.safeParse(input)
      assert.isFalse(actual.success)
    })
    it('should reject a domain without a name', () => {
      const input = {
        systemName: 'my-system',
        environment: 'test',
        [McpClientNamespace.client]: {
          domains: [{}],
          mcp: {
            connection: {
              type: 'http',
              url: 'https://mcp.example.com',
            },
          },
        },
      }
      const actual = schema.safeParse(input)
      assert.isFalse(actual.success)
    })
  })
})
