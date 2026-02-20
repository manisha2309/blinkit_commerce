// backend/middleware/logging.js
const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  const method = req.method;
  const url = req.originalUrl;
  const ip = req.ip || req.connection.remoteAddress;
  
  console.log(`[${timestamp}] ${method} ${url} - IP: ${ip}`);
  
  // Log request body for POST/PUT requests (excluding sensitive data)
  if ((method === 'POST' || method === 'PUT') && req.body) {
    const bodyToLog = { ...req.body };
    // Remove sensitive fields if any
    delete bodyToLog.password;
    delete bodyToLog.token;
    console.log('Request Body:', JSON.stringify(bodyToLog, null, 2));
  }
  
  next();
};

const responseLogger = (req, res, next) => {
  const originalSend = res.send;
  
  res.send = function(data) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] Response ${res.statusCode} for ${req.method} ${req.originalUrl}`);
    
    // Log response body for errors
    if (res.statusCode >= 400) {
      console.log('Response Body:', data);
    }
    
    originalSend.call(this, data);
  };
  
  next();
};

module.exports = {
  requestLogger,
  responseLogger
};