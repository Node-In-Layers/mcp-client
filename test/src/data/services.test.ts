import { assert } from 'chai'
import sinon from 'sinon'
import { TextProperty } from 'functional-models'
import { create } from '../../../src/data/services.js'
import { McpClientNamespace } from '../../../src/types.js'

describe('/src/data/services.ts', () => {
  describe('#getModelProps()', () => {
    it('should delegate model datastore operations to shared mcp services callTool', async () => {
      const callTool = sinon.stub().resolves({
        content: [{ text: JSON.stringify({ id: '1', name: 'Alice' }) }],
      })
      const getServices = sinon.stub()
      getServices.withArgs(McpClientNamespace.mcp).returns({
        callTool,
      })

      const context = {
        config: {
          systemName: 'test-system',
          [McpClientNamespace.client]: {
            domains: [],
            mcp: {
              connection: {
                type: 'http',
                url: 'http://localhost:3000',
              },
            },
          },
        },
        services: {
          getServices,
        },
      } as any

      const dataServices = create()
      const { Model } = dataServices.getModelProps(context)
      const Users = Model({
        pluralName: 'Users',
        namespace: 'app',
        properties: {
          id: TextProperty(),
          name: TextProperty({ required: true }),
        },
      })

      const found = await Users.retrieve('1')

      assert.isDefined(found)
      assert.deepEqual(await found!.toObj(), { id: '1', name: 'Alice' })
      assert.equal(callTool.callCount, 1)
      assert.equal(callTool.firstCall.args[0].name, 'model_retrieve')
      assert.deepEqual(callTool.firstCall.args[0].arguments, {
        id: '1',
        modelType: 'app/Users',
      })
    })
  })
})
