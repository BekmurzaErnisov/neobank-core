import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator'
export class CreateUserDto {
  @IsEmail({}, { message: 'Некорркетный формат Email' })
  @IsNotEmpty({ message: 'Email не может быть пустым' })
  email: string

  @IsString()
  @MinLength(6, { message: 'Пароль должен быть не менее 6 символов' })
  password: string

  @IsString()
  @IsNotEmpty({ message: 'Имя не может быть пустым' })
  firstName: string

  @IsString()
  @IsNotEmpty({ message: 'Фамилия не может быть пустой' })
  lastName: string
}
