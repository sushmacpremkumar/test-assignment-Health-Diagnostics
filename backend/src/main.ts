// backend/src/main.ts
import express, { Request, Response } from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import swaggerUi from 'swagger-ui-express';
import swaggerJsDoc from 'swagger-jsdoc';
import dayjs from 'dayjs';

import {
  initDb,
  insertEvent,
  bulkInsert,
  queryEvents,
  aggregateErrorsPerVehicle,
  mostFrequentCodes,
  vehiclesInCriticalState
} from './storage';
import { parseDiagnosticLine, DiagnosticEvent } from './parser';

const PORT = process.env.PORT || 4001;
const app = express();

app.use(cors());
app.use(express.json());

// --------------------
// Swagger Setup
// --------------------
const swaggerOptions = {
  swaggerDefinition: {
    openapi: '3.0.0',
    info: {
      title: 'Connected Fleet Console API',
      version: '1.0.0',
      description: 'API for vehicle diagnostic events',
    },
    servers: [{ url: `http://localhost:${PORT}` }],
  },
  apis: ['./src/main.ts'], // Point to this file
};
const swaggerDocs = swaggerJsDoc(swaggerOptions);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// --------------------
// Routes
// --------------------

/**
 * @swagger
 * /events/ingest:
 *   post:
 *     summary: Ingest diagnostic events from raw log lines
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               data:
 *                 type: string
 *                 description: Raw diagnostic log lines
 *     responses:
 *       200:
 *         description: Events ingested successfully
 */
app.post('/events/ingest', async (req: Request, res: Response) => {
  try {
    const { data } = req.body;
    if (!data) return res.status(400).json({ message: 'No data provided' });

    const lines = data.split('\n');
    const events: DiagnosticEvent[] = [];

    for (const line of lines) {
      const parsed = parseDiagnosticLine(line.trim());
      if (parsed) {
        parsed.id = uuidv4(); // add unique ID
        events.push(parsed);
      }
    }

    if (events.length > 0) {
      await bulkInsert(events);
    }

    res.json({ message: 'Events ingested', count: events.length });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

/**
 * @swagger
 * /events:
 *   get:
 *     summary: Query diagnostic events
 *     parameters:
 *       - in: query
 *         name: vehicle
 *         schema:
 *           type: string
 *       - in: query
 *         name: code
 *         schema:
 *           type: string
 *       - in: query
 *         name: level
 *         schema:
 *           type: string
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: to
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: List of events
 */
app.get('/events', async (req: Request, res: Response) => {
  try {
    const events = await queryEvents({
      vehicle: req.query.vehicle as string,
      code: req.query.code as string,
      level: req.query.level as string,
      from: req.query.from as string,
      to: req.query.to as string,
      limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
      offset: req.query.offset ? parseInt(req.query.offset as string) : undefined,
    });
    res.json(events);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

/**
 * @swagger
 * /events/agg/errors-per-vehicle:
 *   get:
 *     summary: Get error count per vehicle
 *     parameters:
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: to
 *         schema:
 *           type: string
 *           format: date-time
 *     responses:
 *       200:
 *         description: Aggregated errors per vehicle
 */
app.get('/events/agg/errors-per-vehicle', async (req: Request, res: Response) => {
  try {
    const agg = await aggregateErrorsPerVehicle(req.query.from as string, req.query.to as string);
    res.json(agg);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

/**
 * @swagger
 * /events/agg/top-codes:
 *   get:
 *     summary: Get most frequent error codes
 *     parameters:
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: to
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: top
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Top error codes
 */
app.get('/events/agg/top-codes', async (req: Request, res: Response) => {
  try {
    const top = req.query.top ? parseInt(req.query.top as string) : 10;
    const agg = await mostFrequentCodes(req.query.from as string, req.query.to as string, top);
    res.json(agg);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

/**
 * @swagger
 * /events/agg/critical-vehicles:
 *   get:
 *     summary: Get vehicles in critical state (error threshold)
 *     parameters:
 *       - in: query
 *         name: from
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: to
 *         schema:
 *           type: string
 *           format: date-time
 *       - in: query
 *         name: threshold
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Critical vehicles
 */
app.get('/events/agg/critical-vehicles', async (req: Request, res: Response) => {
  try {
    const threshold = req.query.threshold ? parseInt(req.query.threshold as string) : 3;
    const agg = await vehiclesInCriticalState(threshold, req.query.from as string, req.query.to as string);
    res.json(agg);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

// --------------------
// Start Server
// --------------------
async function bootstrap() {
  await initDb();
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log(`Swagger docs at http://localhost:${PORT}/docs`);
  });
}

bootstrap();
