import express from "express";
import cors from "cors";
import { AppDataSource } from "./data-source";
import eventsRouter from "./routes/events";

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.use("/api/events", eventsRouter);

const start = async () => {
  try {
    await AppDataSource.initialize();
    console.log("Database connected");
    
    app.listen(PORT, () => {
      console.log(`Backend running on http://localhost:${PORT}`);
      console.log(`API Docs: http://localhost:${PORT}/api/events/seed (run once)`);
    });
  } catch (error) {
    console.error("Failed to start:", error);
  }
};

start();
