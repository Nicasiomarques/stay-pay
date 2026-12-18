import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Query,
  Param,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { ApiBody } from '@nestjs/swagger';
import { CreateHotelDto, UpdateHotelDto } from './dto/upsert-hotel.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { HotelsService } from './hotels.service';
import { ListHotelsDto } from './dto/list-hotels.dto';
import { HotelResponseDto } from './dto/hotel-response.dto';
import { JwtAuthGuard } from '@config/jwt/jwt-auth.guard';
import { RolesGuard } from '@common/guards/roles.guard';
import { Roles } from '@common/decorators/roles.decorator';
import { CurrentUser, CurrentUserData } from '@common/decorators/current-user.decorator';
import { assertHotelAccess } from '@common/utils/hotel-access';

@ApiTags('Hotels')
@Controller({
  version: '1',
  path: 'hotels',
})
export class HotelsController {
  constructor(private readonly hotelsService: HotelsService) {}

  @Get()
  @ApiOperation({ summary: 'List all hotels with filters' })
  @ApiResponse({
    status: 200,
    description: 'Hotels retrieved successfully',
    type: HotelResponseDto,
  })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiQuery({ name: 'location', required: false, type: String })
  @ApiQuery({ name: 'minPrice', required: false, type: Number })
  @ApiQuery({ name: 'maxPrice', required: false, type: Number })
  @ApiQuery({ name: 'minRating', required: false, type: Number })
  @ApiQuery({ name: 'guests', required: false, type: Number })
  @ApiQuery({ name: 'amenities', required: false, type: [String] })
  @ApiQuery({ name: 'categories', required: false, type: [String] })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    enum: ['price-asc', 'price-desc', 'rating', 'distance'],
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(@Query() query: ListHotelsDto) {
    return this.hotelsService.getHotels(query);
  }

  @Get('nearby')
  @ApiOperation({ summary: 'Find hotels near coordinates' })
  @ApiResponse({ status: 200, description: 'Nearby hotels retrieved' })
  @ApiQuery({ name: 'latitude', required: true, type: Number })
  @ApiQuery({ name: 'longitude', required: true, type: Number })
  @ApiQuery({ name: 'radius', required: false, type: Number })
  async findNearby(@Query() query: ListHotelsDto) {
    return this.hotelsService.getNearbyHotels(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get hotel details by ID' })
  @ApiResponse({
    status: 200,
    description: 'Hotel retrieved successfully',
    type: HotelResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Hotel not found' })
  @ApiParam({ name: 'id', description: 'Hotel ID', type: Number })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.hotelsService.getHotelById(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Roles('SUPERUSER')
  @ApiOperation({ summary: 'Create a new hotel' })
  @ApiResponse({ status: 201, description: 'Hotel created successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 403, description: 'Forbidden - only superuser can create hotels' })
  async create(@Body() data: CreateHotelDto) {
    return this.hotelsService.createHotel(data);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Roles('SUPERUSER', 'HOTEL_ADMIN')
  @ApiOperation({ summary: 'Update hotel' })
  @ApiResponse({ status: 200, description: 'Hotel updated successfully' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 403, description: 'Not the admin of this hotel' })
  @ApiResponse({ status: 404, description: 'Hotel not found' })
  @ApiParam({ name: 'id', description: 'Hotel ID', type: Number })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() data: UpdateHotelDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    assertHotelAccess(user, id);
    return this.hotelsService.updateHotel(id, data);
  }

  @Patch(':id/images/thumbnail')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Roles('SUPERUSER', 'HOTEL_ADMIN')
  @ApiOperation({ summary: 'Set thumbnail image for hotel' })
  @ApiBody({ schema: { properties: { imageIndex: { type: 'integer' } } } })
  @ApiResponse({ status: 200, description: 'Thumbnail updated successfully' })
  @ApiResponse({ status: 404, description: 'Hotel or image not found' })
  @ApiParam({ name: 'id', description: 'Hotel ID', type: Number })
  async setThumbnail(
    @Param('id', ParseIntPipe) id: number,
    @Body('imageIndex', ParseIntPipe) imageIndex: number,
    @CurrentUser() user: CurrentUserData,
  ) {
    assertHotelAccess(user, id);
    return this.hotelsService.setThumbnail(id, imageIndex);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Roles('SUPERUSER')
  @ApiOperation({ summary: 'Delete hotel' })
  @ApiResponse({ status: 200, description: 'Hotel deleted successfully' })
  @ApiResponse({ status: 403, description: 'Forbidden - only superuser can delete hotels' })
  @ApiResponse({ status: 404, description: 'Hotel not found' })
  @ApiParam({ name: 'id', description: 'Hotel ID', type: Number })
  async delete(@Param('id', ParseIntPipe) id: number) {
    return this.hotelsService.deleteHotel(id);
  }
}
