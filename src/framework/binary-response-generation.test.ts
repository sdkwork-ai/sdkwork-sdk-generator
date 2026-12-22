import { describe, expect, it } from 'vitest';

import { getGenerator } from '../index.js';
import { extractBinaryResponseInfo } from './responses.js';
import type { ApiSpec, GeneratorConfig, Language } from './types.js';

const binarySpec: ApiSpec = {
  openapi: '3.1.0',
  info: { title: 'Internal Binary Content', version: '1.0.0' },
  paths: {
    '/internal/v3/api/files/{fileId}/content': {
      get: {
        summary: 'Retrieve immutable content',
        operationId: 'fileContent.retrieve',
        tags: ['fileContent'],
        security: [{ ApiKey: [] }],
        parameters: [
          {
            name: 'fileId',
            in: 'path',
            required: true,
            schema: { type: 'string' },
          },
        ],
        responses: {
          '200': {
            description: 'Complete content',
            content: {
              'application/octet-stream': {
                schema: { type: 'string', format: 'binary' },
              },
            },
          },
          '206': {
            description: 'Partial content',
            content: {
              'application/octet-stream': {
                schema: { type: 'string', format: 'binary' },
              },
            },
          },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      ApiKey: { type: 'apiKey', in: 'header', name: 'X-API-Key' },
    },
    schemas: {
      ProblemDetail: {
        type: 'object',
        required: ['type', 'title', 'status', 'code', 'traceId'],
        properties: {
          type: { type: 'string' },
          title: { type: 'string' },
          status: { type: 'integer', format: 'int32' },
          code: { type: 'integer', format: 'int32' },
          traceId: { type: 'string', format: 'uuid' },
        },
      },
    },
  },
};

const typedJsonWithBinaryErrorSpec: ApiSpec = {
  openapi: '3.1.0',
  info: { title: 'Typed JSON With Binary Error Fallback', version: '1.0.0' },
  paths: {
    '/internal/v3/api/things': {
      get: {
        summary: 'List things',
        operationId: 'things.list',
        tags: ['things'],
        security: [{ ApiKey: [] }],
        responses: {
          '200': {
            description: 'OK',
            content: {
              'application/json': {
                schema: { $ref: '#/components/schemas/Thing' },
              },
            },
          },
          default: {
            description: 'Unmodified upstream error body for non-JSON media types.',
            content: {
              '*/*': {
                schema: { type: 'string', format: 'binary' },
              },
              'application/json': {
                schema: { $ref: '#/components/schemas/ProblemDetail' },
              },
            },
          },
        },
      },
    },
  },
  components: {
    securitySchemes: {
      ApiKey: { type: 'apiKey', in: 'header', name: 'X-API-Key' },
    },
    schemas: {
      Thing: {
        type: 'object',
        properties: { name: { type: 'string' } },
      },
      ProblemDetail: {
        type: 'object',
        required: ['type', 'title', 'status', 'code', 'traceId'],
        properties: {
          type: { type: 'string' },
          title: { type: 'string' },
          status: { type: 'integer', format: 'int32' },
          code: { type: 'integer', format: 'int32' },
          traceId: { type: 'string', format: 'uuid' },
        },
      },
    },
  },
};

function config(language: Language): GeneratorConfig {
  return {
    name: 'SdkworkDriveInternalSdk',
    version: '1.0.0',
    language,
    sdkType: 'custom',
    outputPath: './test-output',
    apiSpecPath: './internal.openapi.yaml',
    baseUrl: 'http://127.0.0.1:18080',
    apiPrefix: '/internal/v3/api',
    packageName: `sdkwork-drive-internal-sdk-generated-${language}`,
    options: { standardProfile: 'sdkwork-v3' },
  };
}

function generatedContent(files: Array<{ content: string }>): string {
  return files.map((file) => file.content).join('\n');
}

describe('binary response generation', () => {
  it.each([
    ['typescript', 'Promise<Blob>', 'this.client.request<Blob>'],
    ['rust', 'Result<Vec<u8>, SdkworkError>', 'self.client.request_bytes('],
    ['java', 'public byte[] retrieve(', 'client.requestBytes('],
    ['python', 'def retrieve(self, file_id: str) -> bytes:', 'self._client.request_bytes('],
    ['go', 'Retrieve(fileId string) ([]byte, error)', 'a.client.RequestBytes('],
  ] as const)(
    'preserves %s binary responses as bytes without JSON decoding',
    async (language, signature, transportCall) => {
      const generator = getGenerator(language);
      expect(generator).toBeDefined();

      const result = await generator!.generate(config(language), binarySpec);
      const content = generatedContent(result.files);

      expect(result.errors).toEqual([]);
      expect(content).toContain(signature);
      expect(content).toContain(transportCall);
      if (language === 'typescript') {
        expect(content).toContain('binaryResponse: true');
        expect(content).toContain('rawResponse: true');
        expect(content).toContain('new Blob(');
      }
    },
  );

});

describe('typed JSON responses with a binary error fallback', () => {
  it('ignores a binary */* default error body when the success response is JSON', () => {
    const operation = typedJsonWithBinaryErrorSpec.paths['/internal/v3/api/things']?.get;
    expect(
      extractBinaryResponseInfo(operation, typedJsonWithBinaryErrorSpec.components?.schemas ?? {}),
    ).toBeUndefined();
  });

  it('still detects a binary response when the success response itself is binary', () => {
    const operation = binarySpec.paths['/internal/v3/api/files/{fileId}/content']?.get;
    expect(
      extractBinaryResponseInfo(operation, binarySpec.components?.schemas ?? {}),
    ).toMatchObject({
      statusCode: '200',
      mediaType: 'application/octet-stream',
    });
  });

  it.each([
    ['typescript', 'Promise<Thing>', 'binaryResponse: true'],
    ['rust', 'Result<Thing, SdkworkError>', 'request_bytes('],
  ] as const)(
    'keeps %s typed JSON response generation',
    async (language, signature, forbidden) => {
      const generator = getGenerator(language);
      expect(generator).toBeDefined();

      const result = await generator!.generate(
        config(language),
        typedJsonWithBinaryErrorSpec,
      );
      const content = generatedContent(result.files);

      expect(result.errors).toEqual([]);
      expect(content).toContain(signature);
      expect(content).not.toContain(forbidden);
    },
  );
});
