import { describe, expect, it } from 'vitest';
import { parseClientSecret } from '../src/secret';

const VALID = 'cs_01krc70c80rqhdsehgq7b46pg0_secret_abcdefghijklmnopqrstuvwxyz0';

describe('parseClientSecret', () => {
  it('extracts the intent id from a well-formed secret', () => {
    const { intentId, raw } = parseClientSecret(VALID);
    expect(intentId).toBe('01krc70c80rqhdsehgq7b46pg0');
    expect(raw).toBe(VALID);
  });

  it('rejects an empty string', () => {
    expect(() => parseClientSecret('')).toThrowError(/required/);
  });

  it('rejects a missing cs_ prefix', () => {
    expect(() => parseClientSecret('not-a-secret')).toThrowError(/unexpected shape/);
  });

  it('rejects a secret missing the _secret_ separator', () => {
    expect(() => parseClientSecret('cs_01krc70c80rqhdsehgq7b46pg0abcdefghijklmnopqrstuvwxyz0')).toThrowError(
      /unexpected shape/,
    );
  });

  it('rejects a secret with a too-short random suffix', () => {
    expect(() => parseClientSecret('cs_01krc70c80rqhdsehgq7b46pg0_secret_short')).toThrowError(
      /unexpected shape/,
    );
  });

  it('rejects a non-string input', () => {
    expect(() => parseClientSecret(undefined as unknown as string)).toThrowError(/required/);
  });
});
