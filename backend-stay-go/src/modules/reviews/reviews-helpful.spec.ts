import { NotFoundException } from '@nestjs/common';
import { PrismaService } from '@config/prisma/prisma.service';
import { CacheService } from '@config/cache/cache.service';
import { ReviewsService } from './reviews.service';

/** In-memory review + unique (reviewId, userId) vote table. */
function setup() {
  const review = { id: 7, hotelId: 3, helpfulCount: 0 };
  const votes = new Set<string>();
  const tx = {
    reviewHelpfulVote: {
      createMany: jest.fn(
        async ({ data }: { data: Array<{ reviewId: number; userId: number }> }) => {
          let count = 0;
          for (const v of data) {
            const key = `${v.reviewId}:${v.userId}`;
            if (!votes.has(key)) {
              votes.add(key);
              count++;
            }
          }
          return { count };
        },
      ),
    },
    review: {
      findUniqueOrThrow: jest.fn(async () => ({ helpfulCount: review.helpfulCount })),
      update: jest.fn(async () => {
        review.helpfulCount++;
        return { helpfulCount: review.helpfulCount };
      }),
    },
  };
  const prisma = {
    review: {
      findUnique: jest.fn(async ({ where }: { where: { id: number } }) =>
        where.id === review.id ? { hotelId: review.hotelId } : null,
      ),
    },
    $transaction: jest.fn((fn: (t: typeof tx) => unknown) => fn(tx)),
  };
  const cache = { delPattern: jest.fn(), del: jest.fn(), get: jest.fn(), set: jest.fn() };
  const service = new ReviewsService(
    prisma as unknown as PrismaService,
    cache as unknown as CacheService,
  );
  return { service, review, tx, cache };
}

describe('ReviewsService.markHelpful', () => {
  it('counts one vote per user and is idempotent for repeated votes', async () => {
    const { service, review, tx, cache } = setup();

    await expect(service.markHelpful(7, 1)).resolves.toEqual({ helpfulCount: 1, votedByMe: true });
    await expect(service.markHelpful(7, 1)).resolves.toEqual({ helpfulCount: 1, votedByMe: true });
    expect(tx.review.update).toHaveBeenCalledTimes(1);
    expect(cache.delPattern).toHaveBeenCalledTimes(1);

    await expect(service.markHelpful(7, 2)).resolves.toEqual({ helpfulCount: 2, votedByMe: true });
    expect(review.helpfulCount).toBe(2);
  });

  it('404 for an unknown review', async () => {
    const { service } = setup();
    await expect(service.markHelpful(99, 1)).rejects.toBeInstanceOf(NotFoundException);
  });
});
