import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { PagingDto } from 'src/common/dto/paging.dto';

export class CreateProductDto { //name
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsOptional() //description
  @IsString()
  description?: string;

  @Type(() => Number) //price
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  price!: number;
}

export class QueryProductDto extends PagingDto {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  ownerId?: number;

  @ApiPropertyOptional({ example: 'shirt' })
  @IsOptional()
  @IsString()
  search?: string;
}

export class UpdateProductDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  price?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  ownerId?: number;
}