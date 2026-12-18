import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';

import { SellerRequestStatus } from 'src/common/enums/seller-request-status.enum';
import { UserRole } from 'src/common/enums/user-role.enum';
import { getLanguageValue } from 'src/common/helpers/language.helper';
import { Users } from 'src/users/users.model';
import {
  CreateSellerRequestDto,
  QuerySellerRequestDto,
} from './seller-requests.dto';
import { SellerRequests } from './seller-requests.model';
import { getAttributes } from 'sequelize-typescript';
import { WhereOptions } from 'sequelize';

@Injectable()
export class SellerRequestsService {
  constructor(
    @InjectModel(SellerRequests)
    private readonly sellerRequestsModel: typeof SellerRequests,

    @InjectModel(Users)
    private readonly usersModel: typeof Users,
  ) {}

  async createRequest(
    createSellerRequestDto: CreateSellerRequestDto,
    userId: number,
    language = 'en',
  ) {
    const { reason } = createSellerRequestDto;

    // 1. Load the user from the database, including 'role'
    const user = await this.usersModel.findByPk(userId, {
      attributes: ['id', 'role'],
    });

    if (!user) {
      throw new NotFoundException(getLanguageValue(language, 'user_not_found'));
    }

    // 2. Only a real CUSTOMER can ask to become a seller
    if (user.role !== UserRole.CUSTOMER) {
      throw new BadRequestException(
        getLanguageValue(language, 'only_customers_can_request_seller'),
      );
    }

    // 3. Block a second request while one is still waiting
    const pendingRequest = await this.sellerRequestsModel.findOne({
      where: { userId, status: SellerRequestStatus.PENDING },
    });

    if (pendingRequest) {
      throw new BadRequestException(
        getLanguageValue(language, 'seller_request_already_pending'),
      );
    }

    // 4. Create the request (status defaults to PENDING)
    return this.sellerRequestsModel.create({
      userId,
      reason: reason ?? null,
    });
  }

  // GET: Find m* seller requests
  async findMyRequest(userId: number, language = 'en') {
    const requests = await this.sellerRequestsModel.findAll({
      where: { userId },
      order: [['createdAt', 'DESC']],
    });

    if (requests.length === 0) {
      return {
        message: getLanguageValue(language, 'seller_request_not_found'),
        data: [],
      };
    }

    return {
      message: getLanguageValue(language, 'seller_request_list_success'),
      data: requests,
    };
  }

  async findAll(query: QuerySellerRequestDto) { // new
    const page = Number(query.page) || 1;
    const limit = Number(query.limit) || 10;
    const offset = (page - 1) * limit;

    const where: WhereOptions<SellerRequests> = {};

    if (query.status) {
      where.status = query.status;
    }

    const { rows, count } = await this.sellerRequestsModel.findAndCountAll({
      where,
      include: [
        {
          model: Users,
          as: 'user', 
          attributes: ['id', 'code', 'name', 'phone', 'email', 'role'],
        },
        {
          model: Users,
          as: 'reviewer', 
          attributes: ['id', 'code', 'name'],
          required: false,
        },
      ],
      limit,
      offset,
      order: [
        ['createdAt', 'DESC'],
        ['id', 'DESC'],
      ],
      distinct: true,
    });

    return {
      items: rows,
      total: count,
      page,
      limit,
      totalPages: Math.ceil(count / limit),
    };
  }

  async updateStatus(id: number, adminId: number) { // hàm updateStatus hiện tại chỉ check các cơ bản. 
  const transaction = await this.sellerRequestsModel.sequelize!.transaction();

  try {
    // 1. find seller 
    const request = await this.sellerRequestsModel.findByPk(id, {
      transaction,
    });

    if (!request) {
      throw new NotFoundException('seller_request not found.');
    }

    // 2.  only accp when "PENDING"
    if (request.status !== SellerRequestStatus.PENDING) {
      throw new BadRequestException(
        'This request has already been processed.',
      );
    }

    // 3. find user who create seller_request
    const user = await this.usersModel.findByPk(request.userId, {
      transaction,
    });

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    // 4. check the role.
    if (user.role !== UserRole.CUSTOMER) {
      throw new BadRequestException(
        'Only customers can be approved.',
      );
    }

    // 5. update role user -> seller.
    await user.update(
      {
        role: UserRole.SELLER,
      },
      { transaction },
    );

    // 6. upda seller_request
    await request.update(
      {
        status: SellerRequestStatus.APPROVED,
        reviewedBy: adminId,
        reviewedAt: new Date(),
      },
      { transaction },
    );

    // transaction 
    await transaction.commit();

    return {
      message: 'Request approved successfully.',
      data: request,
    };
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}
}
