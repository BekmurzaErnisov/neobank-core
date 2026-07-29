import { IsNotEmpty, IsString } from "class-validator";

export class CheckSubscribeDto {
  @IsString()
  @IsNotEmpty({ message: 'Выберите поставщика услуг' })
  providerId: string

  @IsString()
  @IsNotEmpty({ message: 'Введите номер лицевого счета или телефона'})
  accountNumber: string
}