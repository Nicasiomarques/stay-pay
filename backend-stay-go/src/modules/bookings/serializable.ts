import { Prisma, PrismaClient } from '@generated/prisma/client';

export type Tx = Prisma.TransactionClient;

/** True for PostgreSQL serialization failures / write conflicts surfaced by Prisma. */
export function isSerializationFailure(error: unknown): boolean {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    return error.code === 'P2034';
  }
  const message = (error as Error)?.message ?? '';
  return message.includes('could not serialize access') || message.includes('40001');
}

/** Runs `fn` in a Serializable transaction, retrying once on a serialization failure. */
export async function runSerializable<T>(
  prisma: Pick<PrismaClient, '$transaction'>,
  fn: (tx: Tx) => Promise<T>,
  retries = 1,
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await prisma.$transaction(fn, {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      });
    } catch (error) {
      if (attempt < retries && isSerializationFailure(error)) continue;
      throw error;
    }
  }
}
