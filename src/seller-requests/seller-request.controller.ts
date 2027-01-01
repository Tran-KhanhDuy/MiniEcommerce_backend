import {
  Body,
  Controller,
  Headers,
  Post,
  Get,
  Req,
  UseGuards,
  Query,
  Patch,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { UserRole } from 'src/common/enums/user-role.enum';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { RolesGuard } from 'src/common/guards/role.guard';
import { Roles } from 'src/common/guards/roles.decorator';
import { CreateSellerRequestDto, QuerySellerRequestDto } from './seller-requests.dto';
import { SellerRequestsService } from './seller-requests.service';

@ApiTags('Seller Requests')
@Controller('seller-requests')
export class SellerRequestsController {
  constructor(private readonly sellerRequestsService: SellerRequestsService) {}

  @Post()
  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CUSTOMER)
  create(
    @Body() createSellerRequestDto: CreateSellerRequestDto,
    @Req() req: any,
    @Headers('language') language = 'en',
  ) {
    return this.sellerRequestsService.createRequest(
      createSellerRequestDto,
      req.user.id,
      language,
    );
  }

  // GET: Find m*->seller requests
  @Get('me')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.CUSTOMER)
  @ApiOperation({ summary: 'Get my seller requests' })
  findMyRequest(@Req() req: any, @Headers('language') language = 'en') {
    return this.sellerRequestsService.findMyRequest(req.user.id, language);
  }
  
  @Get()
  @ApiOperation({ summary: 'Admin lists seller requests' }) // new
  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  findAll(@Query() query: QuerySellerRequestDto) {
    return this.sellerRequestsService.findAll(query);
  }
  //new accp someone who love y !
@Patch(':id/approve')
@ApiOperation({ summary: 'Only Admin approves seller request' })
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
approveRequest(
  @Param('id', ParseIntPipe) id: number,
  @Req() req: any,
  @Headers('language') language = 'en',
) {
  return this.sellerRequestsService.approveRequest(
    id,
    req.user.id,
    language,
  );
}
//new reject someone who dont love y !
@Patch(':id/reject')
@ApiOperation({ summary: 'Only Admin rejects seller request' })
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
rejectRequest(
  @Param('id', ParseIntPipe) id: number,
  @Req() req: any,
  @Headers('language') language = 'en',
) {
  return this.sellerRequestsService.rejectRequest(
    id,
    req.user.id,
    language,
  );
}
}
