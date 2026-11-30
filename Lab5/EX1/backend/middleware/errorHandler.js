
const errorHandler = (err, req, res, next) => {
    console.error(err.message);

    if (res.headersSent) {
        return next(err);
    }

    // Invalid MongoDB ObjectId
    if (err.name === "CastError") {
        return res.status(400).json({
            error: "Invalid reel ID"
        });
    }

    // Mongoose schema validation error
    if (err.name === "ValidationError") {
        return res.status(400).json({
            error: err.message
        });
    }

    const status = err.status || err.statusCode;

    // Other client errors
    if (Number.isInteger(status) &&
        status >= 400 && status < 500) {
        return res.status(status).json({
            error: err.message
        });
    }

    // Unexpected server errors
    return res.status(500).json({
        error: "Internal server error"
    });
};

module.exports = errorHandler;
