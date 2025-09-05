function getClientIp(req) {
    let ip = req.ip || req.connection.remoteAddress;

    if (req.headers["x-forwarded-for"]) {
        ip = req.headers["x-forwarded-for"].split(",")[0].trim();
    }

    if (ip === "::1" || ip === "127.0.0.1") {
        return "localhost";
    }

    if (ip.startsWith("::ffff:")) {
        ip = ip.replace("::ffff:", "");
    }

    return ip;
}

module.exports = getClientIp;
