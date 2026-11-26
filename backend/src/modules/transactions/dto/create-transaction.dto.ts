import { IsNotEmpty, IsNumberString, IsString, Length } from 'class-validator';

export class CreateTransactionDto {
  @IsString()
  @IsNotEmpty({ message: 'Выберите счет списания' })
  senderAccountId: string;

  @IsString()
  @IsNotEmpty({ message: 'Укажите счет получателя' })
  @Length(16, 16, { message: 'Номер счета должен состоять строго из 16 цифр' })
  receiverAccountNumber: string;

  @IsNumberString({}, { message: 'Сумма перевода должна быть числом' })
  @IsNotEmpty({ message: 'Укажите сумму перевода' })
  amount: string;
}
