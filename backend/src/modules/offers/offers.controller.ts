import { Controller, Get, Param, Query, ParseIntPipe } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { OffersService } from './offers.service';
import { ListOffersDto } from './dto/list-offers.dto';
import { OffersListResponseDto, OfferResponseDto } from './dto/offer-response.dto';

@ApiTags('Offers')
@Controller({
  version: '1',
  path: 'offers',
})
export class OffersController {
  constructor(private readonly offersService: OffersService) {}

  @Get()
  @ApiOperation({ summary: 'List all active special offers with pagination' })
  @ApiResponse({
    status: 200,
    description: 'Special offers retrieved successfully',
    type: OffersListResponseDto,
  })
  @ApiQuery({ name: 'page', required: false, type: Number })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  async findAll(@Query() query: ListOffersDto) {
    return this.offersService.getOffers(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get special offer details by ID' })
  @ApiResponse({
    status: 200,
    description: 'Special offer retrieved successfully',
    type: OfferResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Special offer not found' })
  @ApiParam({ name: 'id', description: 'Offer ID', type: Number })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.offersService.getOfferById(id);
  }
}