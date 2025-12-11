import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import { Express } from 'express';
import path from 'path';

export function setupSwagger(app: Express){
const specPath = path.join(__dirname,'..','openapi.yaml');
const doc = YAML.load(specPath);
app.use('/docs', swaggerUi.serve, swaggerUi.setup(doc));
}