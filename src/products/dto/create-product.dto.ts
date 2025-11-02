import { IsString, IsNumberString, IsInt, Min, IsOptional } from 'class-validator';

export class CreateProductDto {
  @IsString()
  name: string;

  @IsNumberString()
  price: string;

  @IsInt()
  @Min(0)
  availableUnits: number;

  @IsOptional()
  isActive?: boolean;
}
