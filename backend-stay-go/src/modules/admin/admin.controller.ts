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
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
  ApiQuery,
} from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { CreateAdminDto } from './dto/create-admin.dto';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { JwtAuthGuard } from '@config/jwt/jwt-auth.guard';
import { RolesGuard } from '@common/guards/roles.guard';
import { Roles } from '@common/decorators/roles.decorator';
import { UserRole } from '@prisma/client';
import { CurrentUser } from '@common/decorators/current-user.decorator';

@ApiTags('admin')
@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Post('admins')
  @Roles(UserRole.SUPERUSER)
  @ApiOperation({ summary: 'Create a new admin (superuser only)' })
  @ApiResponse({
    status: 201,
    description: 'Admin successfully created',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - validation error',
  })
  @ApiResponse({
    status: 409,
    description: 'Email already exists',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - not a superuser',
  })
  async create(@Body() dto: CreateAdminDto) {
    return this.adminService.create(dto);
  }

  @Get('admins')
  @Roles(UserRole.SUPERUSER)
  @ApiOperation({ summary: 'List all admins (superuser only)' })
  @ApiResponse({
    status: 200,
    description: 'List of admins',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - not a superuser',
  })
  async findAll() {
    return this.adminService.findAll();
  }

  @Get('admins/stats')
  @Roles(UserRole.SUPERUSER)
  @ApiOperation({ summary: 'Get admin statistics (superuser only)' })
  @ApiResponse({
    status: 200,
    description: 'Admin statistics',
  })
  async getStats() {
    return this.adminService.getStats();
  }

  @Get('admins/hotel/:hotelId')
  @Roles(UserRole.SUPERUSER, UserRole.HOTEL_ADMIN)
  @ApiOperation({ summary: 'List admins for a specific hotel' })
  @ApiParam({ name: 'hotelId', type: Number })
  @ApiResponse({
    status: 200,
    description: 'List of hotel admins',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - cannot access other hotel',
  })
  async findByHotel(@Param('hotelId') hotelId: string, @CurrentUser() user: any) {
    // Hotel admins can only see admins from their own hotel
    if (user.role === UserRole.HOTEL_ADMIN && user.hotelId !== parseInt(hotelId)) {
      return []; // Or return 403, depending on preference
    }
    return this.adminService.findByHotel(parseInt(hotelId));
  }

  @Get('admins/:id')
  @Roles(UserRole.SUPERUSER, UserRole.HOTEL_ADMIN)
  @ApiOperation({ summary: 'Get admin by ID' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Admin details',
  })
  @ApiResponse({
    status: 404,
    description: 'Admin not found',
  })
  async findOne(@Param('id') id: string) {
    return this.adminService.findOne(parseInt(id));
  }

  @Patch('admins/:id')
  @Roles(UserRole.SUPERUSER)
  @ApiOperation({ summary: 'Update admin (superuser only)' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Admin successfully updated',
  })
  @ApiResponse({
    status: 404,
    description: 'Admin not found',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - not a superuser',
  })
  async update(@Param('id') id: string, @Body() dto: UpdateAdminDto) {
    return this.adminService.update(parseInt(id), dto);
  }

  @Delete('admins/:id')
  @Roles(UserRole.SUPERUSER)
  @ApiOperation({ summary: 'Delete admin (superuser only)' })
  @ApiParam({ name: 'id', type: Number })
  @ApiResponse({
    status: 200,
    description: 'Admin successfully deleted',
  })
  @ApiResponse({
    status: 404,
    description: 'Admin not found',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - not a superuser',
  })
  async remove(@Param('id') id: string) {
    return this.adminService.remove(parseInt(id));
  }
}
