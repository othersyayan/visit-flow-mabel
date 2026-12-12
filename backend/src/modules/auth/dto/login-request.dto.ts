import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginRequestDto {
  @ApiProperty({ example: 'sales.demo@visitflow.local' })
  @IsEmail({}, { message: 'Format email tidak valid' })
  email!: string;

  @ApiProperty({ example: 'VisitFlow#2026' })
  @IsString()
  @IsNotEmpty({ message: 'Password wajib diisi' })
  password!: string;
}
