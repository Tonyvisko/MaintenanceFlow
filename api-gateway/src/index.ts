import express from 'express';
import cors from 'cors';
import { createGatewayRouter } from './routes';
import { errorHandler, notFoundHandler, requestLogger } from './middleware/error.middleware';
import { gatewayConfig } from './config/environment';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(requestLogger);

app.use(createGatewayRouter());

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = gatewayConfig.port;

app.listen(PORT, () => {
    console.log(`🚀 API Gateway running on port ${PORT}`);
});

export default app;
