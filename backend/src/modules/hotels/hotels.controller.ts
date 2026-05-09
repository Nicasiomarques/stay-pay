import {
  Controller,
  Get,
  Query,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { HotelsService } from './hotels.service';
import { ListHotelsDto } from './dto/list-hotels.dto';
import { HotelResponseDto } from './dto/hotel-response.dto';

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
}
