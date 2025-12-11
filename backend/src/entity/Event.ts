import { Entity, PrimaryGeneratedColumn, Column, Index } from "typeorm";

export type EventLevel = "INFO" | "WARN" | "ERROR";

@Entity()
@Index(["vehicleId"])
@Index(["code"])
@Index(["level"])
export class Event {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column("datetime")
  timestamp!: Date;

  @Column()
  vehicleId!: string;

  @Column()
  level!: EventLevel;

  @Column()
  code!: string;

  @Column("text")
  message!: string;
}
