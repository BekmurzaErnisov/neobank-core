import { IsIn, IsNotEmpty, IsString } from "class-validator";

export class CreateAccountDto {
  @IsString()
  @IsNotEmpty({ message: 'Валюта не может быть пустой' })
  @IsIn(['KGS', 'USD'], { message: 'Банк поддерживает только валюты KGS и USD'})
  currency: string
}
