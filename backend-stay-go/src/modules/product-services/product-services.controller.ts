import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ProductServicesService } from './product-services.service';
import { CreateProductServiceDto } from './dto/create-product-service.dto';
import { UpdateProductServiceDto } from './dto/update-product-service.dto';
import { ProductServiceResponseDto } from './dto/product-service-response.dto';
import { JwtAuthGuard } from '@config/jwt/jwt-auth.guard';
import { RolesGuard } from '@common/guards/roles.guard';
import { Roles } from '@common/decorators/roles.decorator';
import { CurrentUser, CurrentUserData } from '@common/decorators/current-user.decorator';
import { assertHotelAccess } from '@common/utils/hotel-access';

@ApiTags('Product Services')
@Controller({
  version: '1',
  path: 'hotels/:hotelId/product-services',
})
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth('JWT-auth')
export class ProductServicesController {
  constructor(private readonly productServicesService: ProductServicesService) {}

  @Get()
  @ApiOperation({ summary: 'List all product services for a hotel' })
  @ApiResponse({
    status: 200,
    description: 'Product services retrieved successfully',
    type: [ProductServiceResponseDto],
  })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  async findAll(@Param('hotelId', ParseIntPipe) hotelId: number) {
    return this.productServicesService.getByHotel(hotelId);
  }

  @Post()
  @Roles('SUPERUSER', 'HOTEL_ADMIN')
  @ApiOperation({ summary: 'Create a new product service for a hotel' })
  @ApiResponse({ status: 201, description: 'Product service created successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  async create(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @Body() data: CreateProductServiceDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    assertHotelAccess(user, hotelId);
    return this.productServicesService.create(hotelId, data);
  }

  @Patch(':id')
  @Roles('SUPERUSER', 'HOTEL_ADMIN')
  @ApiOperation({ summary: 'Update a product service' })
  @ApiResponse({ status: 200, description: 'Product service updated successfully' })
  @ApiResponse({ status: 404, description: 'Product service not found' })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  @ApiParam({ name: 'id', description: 'Product Service ID', type: Number })
  async update(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateProductServiceDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    assertHotelAccess(user, hotelId);
    return this.productServicesService.update(hotelId, id, data);
  }

  @Delete(':id')
  @Roles('SUPERUSER', 'HOTEL_ADMIN')
  @ApiOperation({ summary: 'Delete a product service' })
  @ApiResponse({ status: 200, description: 'Product service deleted successfully' })
  @ApiResponse({ status: 404, description: 'Product service not found' })
  @ApiParam({ name: 'hotelId', description: 'Hotel ID', type: Number })
  @ApiParam({ name: 'id', description: 'Product Service ID', type: Number })
  async delete(
    @Param('hotelId', ParseIntPipe) hotelId: number,
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() user: CurrentUserData,
  ) {
    assertHotelAccess(user, hotelId);
    return this.productServicesService.delete(hotelId, id);
  }
}
