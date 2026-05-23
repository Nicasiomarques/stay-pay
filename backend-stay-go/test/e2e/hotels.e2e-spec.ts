import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';

describe('Hotels API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('/health (GET)', () => {
    it('should return health status', () => {
      return request(app.getHttpServer())
        .get('/health')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('status');
          expect(res.body).toHaveProperty('timestamp');
          expect(res.body).toHaveProperty('services');
        });
    });
  });

  describe('/api/hotels (GET)', () => {
    it('should return paginated list of hotels', () => {
      return request(app.getHttpServer())
        .get('/api/hotels')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('hotels');
          expect(res.body).toHaveProperty('meta');
          expect(Array.isArray(res.body.hotels)).toBe(true);
          expect(res.body.meta).toHaveProperty('total');
          expect(res.body.meta).toHaveProperty('page');
          expect(res.body.meta).toHaveProperty('perPage');
          expect(res.body.meta).toHaveProperty('totalPages');
        });
    });

    it('should filter hotels by location', () => {
      return request(app.getHttpServer())
        .get('/api/hotels?location=Luanda')
        .expect(200)
        .expect((res) => {
          expect(res.body.hotels).toBeDefined();
          expect(res.body.hotels.length).toBeGreaterThan(0);
        });
    });

    it('should filter hotels by price range', () => {
      return request(app.getHttpServer())
        .get('/api/hotels?minPrice=10000&maxPrice=50000')
        .expect(200)
        .expect((res) => {
          expect(res.body.hotels).toBeDefined();
          res.body.hotels.forEach((hotel: any) => {
            expect(hotel.price).toBeGreaterThanOrEqual(10000);
            expect(hotel.price).toBeLessThanOrEqual(50000);
          });
        });
    });

    it('should filter hotels by minimum rating', () => {
      return request(app.getHttpServer())
        .get('/api/hotels?minRating=4.5')
        .expect(200)
        .expect((res) => {
          expect(res.body.hotels).toBeDefined();
          res.body.hotels.forEach((hotel: any) => {
            expect(hotel.rating).toBeGreaterThanOrEqual(4.5);
          });
        });
    });

    it('should filter hotels by amenities', () => {
      return request(app.getHttpServer())
        .get('/api/hotels?amenities=wifi,pool')
        .expect(200)
        .expect((res) => {
          expect(res.body.hotels).toBeDefined();
        });
    });

    it('should filter hotels by categories', () => {
      return request(app.getHttpServer())
        .get('/api/hotels?categories=HOTEL,PENSAO')
        .expect(200)
        .expect((res) => {
          expect(res.body.hotels).toBeDefined();
        });
    });

    it('should handle pagination correctly', () => {
      return request(app.getHttpServer())
        .get('/api/hotels?page=1&limit=5')
        .expect(200)
        .expect((res) => {
          expect(res.body.hotels).toHaveLength(5);
          expect(res.body.meta.page).toBe(1);
          expect(res.body.meta.perPage).toBe(5);
        });
    });

    it('should handle invalid parameters', () => {
      return request(app.getHttpServer())
        .get('/api/hotels?page=-1')
        .expect(400)
        .expect((res) => {
          expect(res.body).toHaveProperty('error');
          expect(res.body.error.code).toBe('VALIDATION_ERROR');
        });
    });
  });

  describe('/api/hotels/:id (GET)', () => {
    it('should return hotel details', () => {
      return request(app.getHttpServer())
        .get('/api/hotels/1')
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('hotel');
          expect(res.body.hotel).toHaveProperty('id');
          expect(res.body.hotel).toHaveProperty('name');
          expect(res.body.hotel).toHaveProperty('location');
          expect(res.body.hotel).toHaveProperty('rating');
          expect(res.body.hotel).toHaveProperty('rooms');
          expect(res.body.hotel).toHaveProperty('amenities');
        });
    });

    it('should return 404 for non-existent hotel', () => {
      return request(app.getHttpServer())
        .get('/api/hotels/99999')
        .expect(404)
        .expect((res) => {
          expect(res.body).toHaveProperty('error');
          expect(res.body.error.code).toBe('NOT_FOUND');
        });
    });
  });
});
