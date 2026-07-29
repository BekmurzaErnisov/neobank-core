import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity('billing_providers')
export class Provider {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column()
  name: string

  @Column()
  category: string
}