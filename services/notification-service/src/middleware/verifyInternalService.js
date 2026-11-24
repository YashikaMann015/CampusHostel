const verifyInternalService = (req, res, next) => {
    const serviceSecret = req.headers["x-internal-service-secret"];

    if (!serviceSecret || serviceSecret !== process.env.INTERNAL_SERVICE_SECRET) {
        return res.status(403).json({
            message: "Access denied. Invalid internal service credentials."
        });
    }

    next();
};

module.exports = verifyInternalService;