const rateLimit = require('express-rate-limit');

const scanLimiter = rateLimit({
  windowMs: 60 * 1000, 
  max: 30,
  message: { success: false, error: "Too many scan requests, please try again after a minute", code: 429 },
  standardHeaders: true, 
  legacyHeaders: false, 
});

module.exports = { scanLimiter };
