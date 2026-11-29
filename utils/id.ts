let sequenceCounter = 0;

/**
 * Generates a collision-resistant unique identifier.
 * Prefers Web Crypto randomUUID when available, with a monotonic + random fallback.
 */
export function generateId(): string {
  const cryptoObj = globalThis.crypto as { randomUUID?: () => string } | undefined;
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') {
    return cryptoObj.randomUUID();
  }

  sequenceCounter = (sequenceCounter + 1) % 1_000_000;
  const timestamp = Date.now().toString(36);
  const seq = sequenceCounter.toString(36).padStart(4, '0');
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `${timestamp}-${seq}-${randomPart}`;
}

/**
 * Unbiased Fisher-Yates shuffle returning a new array.
 */
export function shuffleArray<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
