import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

const logStream = fs.createWriteStream(path.join(logsDir, 'api.log'), { flags: 'a' });

export const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.originalUrl;
  const ip = req.ip;
  const userAgent = req.get('user-agent');

  // Log request
  const logMessage = `[${timestamp}] ${method} ${url} - IP: ${ip} - User-Agent: ${userAgent}\n`;
  logStream.write(logMessage);

  // Log response
  const originalSend = res.send;
  res.send = function (body) {
    const responseLog = `[${timestamp}] Response ${res.statusCode} - ${url}\n`;
    logStream.write(responseLog);
    originalSend.call(this, body);
  };

  next();
}; 