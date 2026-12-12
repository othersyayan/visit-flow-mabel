import { ApiProperty } from '@nestjs/swagger';

export class LoginUserResponseDto {
  @ApiProperty({ example: '6650a1b2c3d4e5f6a7b8c9d0' })
  id: string;

  @ApiProperty({ example: 'John Doe' })
  name: string;

  @ApiProperty({ example: 'example@gmail.com' })
  email: string;

  @ApiProperty({ example: 'role' })
  role: string;
}

export class LoginResponseDto {
  @ApiProperty({
    example: 'jwt-token',
  })
  accessToken: string;

  @ApiProperty({
    example: {
      id: '6650a1b2c3d4e5f6a7b8c9d0',
      name: 'John Doe',
      email: 'example@gmail.com',
      role: 'role',
    },
  })
  user: LoginUserResponseDto;
}
