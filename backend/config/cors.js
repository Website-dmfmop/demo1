const cors = require('cors');

const LOCAL_DEV_ORIGIN_RE = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const getAllowedOrigins = () => {
    return process.env.ALLOWED_ORIGINS
        ? process.env.ALLOWED_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean)
        : ['http://localhost:5173'];
};

const isOriginAllowed = (origin) => {
    if (!origin) return true;
    const allowedOrigins = getAllowedOrigins();
    if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
        return true;
    }
    if (process.env.NODE_ENV !== 'production' && LOCAL_DEV_ORIGIN_RE.test(origin)) {
        return true;
    }
    return false;
};

const corsOriginValidator = (origin, callback) => {
    if (isOriginAllowed(origin)) {
        callback(null, true);
    } else {
        callback(new Error('Not allowed by CORS'));
    }
};

const expressCors = cors({
    origin: corsOriginValidator
});

module.exports = { expressCors, getAllowedOrigins, isOriginAllowed, corsOriginValidator };
