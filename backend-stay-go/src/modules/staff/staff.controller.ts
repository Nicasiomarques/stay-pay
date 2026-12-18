import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { StaffService } from './staff.service';
import { CreateStaffDto } from './dto/create-staff.dto';
import { UpdateStaffDto } from './dto/update-staff.dto';
import { JwtAuthGuard } from '@config/jwt/jwt-auth.guard';
import { RolesGuard } from '@common/guards/roles.guard';
import { Roles } from '@common/decorators/roles.decorator';
import { CurrentUser, CurrentUserData } from '@common/decorators/current-user.decorator';
import { UserRole } from '@prisma/client';

@ApiTags('staff')
@Controller('staff')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class StaffController {
  constructor(private readonly staffService: StaffService) {}

  @Post()
  @Roles(UserRole.SUPERUSER, UserRole.HOTEL_ADMIN)
  @ApiOperation({ summary: 'Create a new staff member' })
  @ApiResponse({
    status: 201,
    description: 'Staff member successfully created',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - validation error',
  })
  @ApiResponse({
    status: 409,
    description: 'Email already exists',
  })
  async create(@Body() dto: CreateStaffDto, @CurrentUser() user: CurrentUserData) {
    return this.staffService.create(dto, user);
  }

  @Get()
  @Roles(UserRole.SUPERUSER, UserRole.HOTEL_ADMIN)
  @ApiOperation({ summary: 'List staff members' })
  @ApiQuery({ name: 'hotelId', required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: 'List of staff members',
  })
  async findAll(
    @CurrentUser() user: CurrentUserData,
    @Query('hotelId') hotelId?: string,
  ) {
    return this.staffService.findAll(
      hotelId ? parseInt(hotelId) : undefined,
      user.role,
      user.hotelId,
    );
  }

  @Get('stats')
  @Roles(UserRole.SUPERUSER, UserRole.HOTEL_ADMIN)
  @ApiOperation({ summary: 'Get staff statistics' })
  @ApiQuery({ name: 'hotelId', required: false, type: Number })
  @ApiResponse({
    status: 200,
    description: 'Staff statistics',
  })
  async getStats(
    @CurrentUser() user: CurrentUserData,
    @Query('hotelId') hotelId?: string,
  ) {
    return this.staffService.getStats(
      hotelId ? parseInt(hotelId) : undefined,
      user.role,
      user.hotelId,
    );
  }

  @Get(':id')
  @Roles(UserRole.SUPERUSER, UserRole.HOTEL_ADMIN)
  @ApiOperation({ summary: 'Get staff member by ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Staff member details',
  })
  @ApiResponse({
    status: 404,
    description: 'Staff not found',
  })
  async findOne(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: CurrentUserData) {
    return this.staffService.findOne(id, user);
  }

  @Patch(':id')
  @Roles(UserRole.SUPERUSER, UserRole.HOTEL_ADMIN)
  @ApiOperation({ summary: 'Update staff member' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Staff member successfully updated',
  })
  @ApiResponse({
    status: 404,
    description: 'Staff not found',
  })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateStaffDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.staffService.update(id, dto, user);
  }

  @Delete(':id')
  @Roles(UserRole.SUPERUSER, UserRole.HOTEL_ADMIN)
  @ApiOperation({ summary: 'Delete staff member' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Staff member successfully deleted',
  })
  @ApiResponse({
    status: 404,
    description: 'Staff not found',
  })
  async remove(@Param('id', ParseIntPipe) id: number, @CurrentUser() user: CurrentUserData) {
    return this.staffService.remove(id, user);
  }
}
