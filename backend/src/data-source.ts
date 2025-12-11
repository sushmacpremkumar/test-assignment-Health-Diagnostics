import { DataSource } from "typeorm";
import { Event } from "./entity/Event";

export const AppDataSource = new DataSource({
  type: "sqlite",
  database: "fleet.db",
  synchronize: true,
  logging: false,
  entities: [Event],
});
