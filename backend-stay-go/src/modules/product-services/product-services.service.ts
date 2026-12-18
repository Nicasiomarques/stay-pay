import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { ProductService } from '@generated/prisma/client';
import { PrismaService } from '@config/prisma/prisma.service';
import { CreateProductServiceDto } from './dto/create-product-service.dto';
import { UpdateProductServiceDto } from './dto/update-product-service.dto';
import { ProductServiceResponseDto } from './dto/product-service-response.dto';

@Injectable()
export class ProductServicesService {
  private readonly logger = new Logger(ProductServicesService.name);

  constructor(private readonly prisma: PrismaService) {}

  async getByHotel(hotelId: number): Promise<ProductServiceResponseDto[]> {
    const services = await this.prisma.productService.findMany({
      where: { hotelId },
      orderBy: { name: 'asc' },
    });
    return services.map((s) => this.mapToDTO(s));
  }

  async getById(id: number): Promise<ProductServiceResponseDto> {
    const service = await this.prisma.productService.findUnique({
      where: { id },
    });
    if (!service) {
      throw new NotFoundException('Produto/Serviço não encontrado');
    }
    return this.mapToDTO(service);
  }

  async create(hotelId: number, data: CreateProductServiceDto): Promise<ProductServiceResponseDto> {
    const hotel = await this.prisma.hotel.findUnique({
      where: { id: hotelId },
      select: { id: true },
    });
    if (!hotel) {
      throw new NotFoundException('Hotel não encontrado');
    }
    const service = await this.prisma.productService.create({
      data: {
        hotelId,
        name: data.name,
        imageUrl: data.imageUrl || null,
      },
    });
    this.logger.log(`Product service created: ${service.id} for hotel ${hotelId}`);
    return this.mapToDTO(service);
  }

  async update(
    hotelId: number,
    id: number,
    data: UpdateProductServiceDto,
  ): Promise<ProductServiceResponseDto> {
    await this.findInHotel(hotelId, id);
    const service = await this.prisma.productService.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.imageUrl !== undefined && { imageUrl: data.imageUrl }),
      },
    });
    this.logger.log(`Product service updated: ${service.id}`);
    return this.mapToDTO(service);
  }

  async delete(hotelId: number, id: number): Promise<void> {
    await this.findInHotel(hotelId, id);
    await this.prisma.productService.delete({ where: { id } });
    this.logger.log(`Product service deleted: ${id}`);
  }

  /** 404 unless the product/service exists and belongs to the hotel in the path. */
  private async findInHotel(hotelId: number, id: number) {
    const existing = await this.prisma.productService.findFirst({ where: { id, hotelId } });
    if (!existing) {
      throw new NotFoundException('Produto/Serviço não encontrado');
    }
    return existing;
  }

  private mapToDTO(service: ProductService): ProductServiceResponseDto {
    return {
      id: service.id,
      hotelId: service.hotelId,
      name: service.name,
      imageUrl: service.imageUrl || undefined,
    };
  }
}
