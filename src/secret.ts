/**
 * Parses a Vorgio checkout-intent `client_secret` of the form
 * `cs_{ulid}_secret_{rand}`.
 *
 * The format is minted server-side by `App\Http\Controllers\Api\V1\
 * CheckoutIntentController::generateClientSecret()`. ULIDs are Crockford
 * base32 (lowercased by `HasUlids::newUniqueId()`) so `_secret_` is an
 * unambiguous delimiter.
 *
 * Throws if the input doesn't match the expected shape — callers should let
 * this propagate to `onError` rather than guess at recovery.
 */
export interface ParsedClientSecret {
  intentId: string;
  raw: string;
}

const PATTERN = /^cs_([0-9a-hjkmnp-tv-z]{26})_secret_[A-Za-z0-9]{27}$/;

export function parseClientSecret(input: string): ParsedClientSecret {
  if (typeof input !== 'string' || input.length === 0) {
    throw new Error('clientSecret is required');
  }

  const match = PATTERN.exec(input);
  if (!match) {
    throw new Error(
      'clientSecret has an unexpected shape. Expected `cs_{ulid}_secret_{27 chars}`.',
    );
  }

  return { intentId: match[1]!, raw: input };
}
