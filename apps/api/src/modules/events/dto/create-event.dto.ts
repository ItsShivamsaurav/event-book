import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsInt, IsNumber, IsString, Min } from 'class-validator';

export class CreateEventDto {
  @ApiProperty() @IsString() name: string;
  @ApiProperty() @IsString() description: string;
  @ApiProperty() @IsString() venue: string;
  @ApiProperty() @IsString() category: string;
  @ApiProperty() @IsDateString() startDate: string;
  @ApiProperty() @IsDateString() endDate: string;
  @ApiProperty({ minimum: 0 }) @IsNumber() @Min(0) price: number;
  @ApiProperty({ minimum: 1 }) @IsInt() @Min(1) totalSeats: number;
}
