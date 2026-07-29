import { IsNotEmpty, IsNumberString, IsString } from "class-validator";

export class PayBillDto {
  @IsString()
  @IsNotEmpty({ message: 'Укажите ID абонента'})
  subscriberId: string

  @IsString()
  @IsNotEmpty({ message: 'Выберите счет списания' })
  senderAccountId: string

  @IsNumberString({}, { message: 'Сумма должна быть числом' })
  @IsNotEmpty({ message: 'Укажите сумму оплаты' })
  amount: string
}