import { ConflictException, Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as bcrypt from 'bcrypt'

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>
  ) {}

  async create(createUserDto: CreateUserDto): Promise<Omit<User, 'passwordHash'>> {
    const { email, password, firstName, lastName } = createUserDto
    
    const candidate = await this.usersRepository.findOne({ where: { email } })
    if(candidate) {
      throw new ConflictException('Пользователь с таким Email уже зарегистрирован')
    }

    const salt = await bcrypt.genSalt(10)
    const passwordHash = await bcrypt.hash(password, salt)

    const newUser = this.usersRepository.create({
      email,
      passwordHash,
      firstName,
      lastName,
    })

    const savedUser = await this.usersRepository.save(newUser)

    const { passwordHash: _, ...userWithoutPassword } = savedUser

    return userWithoutPassword
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } })
  }
}
