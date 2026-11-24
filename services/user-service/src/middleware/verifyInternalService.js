const verifyInternalService = (req, res, next) => {
    const serviceSecret = req.headers["x-internal-service-secret"];
    const expectedSecret = process.env.INTERNAL_SERVICE_SECRET;

    if (!expectedSecret || !serviceSecret || serviceSecret !== expectedSecret) {
        return res.status(403).json({
            success: false,
            message: "Internal service access denied"
        });
    }

    next();
};

module.exports = verifyInternalService;