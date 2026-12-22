import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('package exports', () => {
  it('includes only source-level native rust integration client files in published package files', () => {
    const packageJson = JSON.parse(
      readFileSync(resolve(process.cwd(), 'package.json'), 'utf-8')
    ) as {
      files?: string[];
    };

    expect(packageJson.files).toEqual(expect.arrayContaining([
      'rust/Cargo.toml',
      'rust/README.md',
      'rust/src',
      'rust/tests',
    ]));
    expect(packageJson.files).not.toContain('rust');
    expect(packageJson.files).not.toContain('rust/target');
    expect(packageJson.files).not.toContain('rust/Cargo.lock');
  });

  it('exposes a stable node-only output sync entry for programmatic safe writes', () => {
    const packageJson = JSON.parse(
      readFileSync(resolve(process.cwd(), 'package.json'), 'utf-8')
    ) as {
      exports?: Record<string, { import?: string; types?: string }>;
    };

    expect(packageJson.exports?.['./node/output-sync']).toEqual({
      import: './runtime/node/output-sync.js',
      types: './dist/node/output-sync.d.ts',
    });
  });

  it('exposes a stable node-only generate entry for end-to-end programmatic sdk creation', () => {
    const packageJson = JSON.parse(
      readFileSync(resolve(process.cwd(), 'package.json'), 'utf-8')
    ) as {
      exports?: Record<string, { import?: string; types?: string }>;
    };

    expect(packageJson.exports?.['./node/generate']).toEqual({
      import: './runtime/node/generate.js',
      types: './dist/node/generate.d.ts',
    });
  });

  it('exposes a stable node-only execution report entry for downstream automation', () => {
    const packageJson = JSON.parse(
      readFileSync(resolve(process.cwd(), 'package.json'), 'utf-8')
    ) as {
      exports?: Record<string, { import?: string; types?: string }>;
    };

    expect(packageJson.exports?.['./node/execution-report']).toEqual({
      import: './runtime/node/execution-report.js',
      types: './dist/node/execution-report.d.ts',
    });
  });

  it('exposes a stable node-only control plane entry for downstream agent orchestration', () => {
    const packageJson = JSON.parse(
      readFileSync(resolve(process.cwd(), 'package.json'), 'utf-8')
    ) as {
      exports?: Record<string, { import?: string; types?: string }>;
    };

    expect(packageJson.exports?.['./node/control-plane']).toEqual({
      import: './runtime/node/control-plane.js',
      types: './dist/node/control-plane.d.ts',
    });
  });

  it('exposes a stable node-only init entry for programmatic workspace scaffolding', () => {
    const packageJson = JSON.parse(
      readFileSync(resolve(process.cwd(), 'package.json'), 'utf-8')
    ) as {
      exports?: Record<string, { import?: string; types?: string }>;
    };

    expect(packageJson.exports?.['./node/init']).toEqual({
      import: './runtime/node/init.js',
      types: './dist/node/init.d.ts',
    });
  });

  it('exposes a stable node-only spec loader entry for programmatic spec loading', () => {
    const packageJson = JSON.parse(
      readFileSync(resolve(process.cwd(), 'package.json'), 'utf-8')
    ) as {
      exports?: Record<string, { import?: string; types?: string }>;
    };

    expect(packageJson.exports?.['./node/spec-loader']).toEqual({
      import: './runtime/node/spec-loader.js',
      types: './dist/node/spec-loader.d.ts',
    });
  });

  it('exposes a stable node-only versioning entry for programmatic sdk version resolution', () => {
    const packageJson = JSON.parse(
      readFileSync(resolve(process.cwd(), 'package.json'), 'utf-8')
    ) as {
      exports?: Record<string, { import?: string; types?: string }>;
    };

    expect(packageJson.exports?.['./node/versioning']).toEqual({
      import: './runtime/node/versioning.js',
      types: './dist/node/versioning.d.ts',
    });
  });

  it('exposes a stable node-only generate sdk entry for programmatic sdk generation', () => {
    const packageJson = JSON.parse(
      readFileSync(resolve(process.cwd(), 'package.json'), 'utf-8')
    ) as {
      exports?: Record<string, { import?: string; types?: string }>;
    };

    expect(packageJson.exports?.['./node/generate-sdk']).toEqual({
      import: './runtime/node/generate-sdk.js',
      types: './dist/node/generate-sdk.d.ts',
    });
  });
});
