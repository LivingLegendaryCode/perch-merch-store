import csrf from 'csurf';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { APIError } from './errorHandler.js';

// CSRF Protection
export const csrfProtection = csrf({
    cookie: {
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict'
    }
});

// Rate Limiting Configuration
const createRateLimiter = (windowMs, max, message) => rateLimit({
    windowMs,
    max,
    message: { status: 'error', message }
});

// Different rate limits for different routes
export const authLimiter = createRateLimiter(
    15 * 60 * 1000, // 15 minutes
    5, // 5 attempts
    'Too many login attempts. Please try again later.'
);

export const apiLimiter = createRateLimiter(
    60 * 1000, // 1 minute
    100, // 100 requests
    'Too many requests. Please try again later.'
);

// Enhanced Security Headers
export const securityHeaders = helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", 'cdn.jsdelivr.net'],
            styleSrc: ["'self'", "'unsafe-inline'", 'fonts.googleapis.com'],
            imgSrc: ["'self'", 'data:', 'https:'],
            fontSrc: ["'self'", 'fonts.gstatic.com'],
            objectSrc: ["'none'"],
            upgradeInsecureRequests: []
        }
    },
    crossOriginEmbedderPolicy: true,
    crossOriginOpenerPolicy: { policy: 'same-origin' },
    crossOriginResourcePolicy: { policy: 'same-site' },
    dnsPrefetchControl: { allow: false },
    expectCt: {
        maxAge: 30,
        enforce: true
    },
    frameguard: { action: 'deny' },
    hidePoweredBy: true,
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
    },
    ieNoOpen: true,
    noSniff: true,
    originAgentCluster: true,
    permittedCrossDomainPolicies: { permittedPolicies: 'none' },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    xssFilter: true
});

// Request Sanitization
export const sanitizeRequest = (req, res, next) => {
    try {
        // Sanitize request body
        if (req.body) {
            Object.keys(req.body).forEach(key => {
                if (typeof req.body[key] === 'string') {
                    req.body[key] = req.body[key]
                        .replace(/[<>]/g, '') // Remove < and >
                        .trim(); // Remove whitespace
                }
            });
        }

        // Sanitize query parameters
        if (req.query) {
            Object.keys(req.query).forEach(key => {
                if (typeof req.query[key] === 'string') {
                    req.query[key] = req.query[key]
                        .replace(/[<>]/g, '')
                        .trim();
                }
            });
        }

        next();
    } catch (error) {
        next(new APIError('Invalid request data', 400));
    }
};

// IP Filtering
export const ipFilter = (req, res, next) => {
    const blacklistedIPs = process.env.BLACKLISTED_IPS ? process.env.BLACKLISTED_IPS.split(',') : [];
    const clientIP = req.ip || req.connection.remoteAddress;

    if (blacklistedIPs.includes(clientIP)) {
        return next(new APIError('Access denied', 403));
    }

    next();
};

// Request Size Limiter
export const requestSizeLimiter = (req, res, next) => {
    const contentLength = parseInt(req.headers['content-length'], 10);
    const MAX_SIZE = 10 * 1024 * 1024; // 10MB

    if (contentLength > MAX_SIZE) {
        return next(new APIError('Request entity too large', 413));
    }

    next();
};

// Validate Content Type
export const validateContentType = (req, res, next) => {
    if (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH') {
        const contentType = req.headers['content-type'];
        if (!contentType || !contentType.includes('application/json')) {
            return next(new APIError('Content-Type must be application/json', 415));
        }
    }
    next();
}; 