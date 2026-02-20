// backend/middleware/rateLimit.js
const rateLimitStore = new Map();

const createRateLimit = (maxRequests = 100, windowMs = 60 * 1000) => {
  return (req, res, next) => {
    const clientIP = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    const windowStart = now - windowMs;
    
    // Clean old entries
    if (rateLimitStore.has(clientIP)) {
      const requests = rateLimitStore.get(clientIP);
      const validRequests = requests.filter(timestamp => timestamp > windowStart);
      rateLimitStore.set(clientIP, validRequests);
    }
    
    // Check rate limit
    const requests = rateLimitStore.get(clientIP) || [];
    
    if (requests.length >= maxRequests) {
      return res.status(429).json({
        error: 'Too Many Requests',
        message: `Rate limit exceeded. Maximum ${maxRequests} requests per minute.`,
        retryAfter: Math.ceil((requests[0] - windowStart) / 1000)
      });
    }
    
    // Add current request
    requests.push(now);
    rateLimitStore.set(clientIP, requests);
    
    // Set rate limit headers
    res.set({
      'X-RateLimit-Limit': maxRequests,
      'X-RateLimit-Remaining': Math.max(0, maxRequests - requests.length),
      'X-RateLimit-Reset': new Date(now + windowMs).toISOString()
    });
    
    next();
  };
};

// Different rate limits for different endpoints
const apiRateLimit = createRateLimit(100, 60 * 1000); // 100 requests per minute
const paymentRateLimit = createRateLimit(10, 60 * 1000); // 10 payment requests per minute
const cartRateLimit = createRateLimit(50, 60 * 1000); // 50 cart operations per minute

module.exports = {
  apiRateLimit,
  paymentRateLimit,
  cartRateLimit
};