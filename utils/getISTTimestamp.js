function getISTTimestamp() {
    return new Date()
        .toLocaleString("en-IN", {
            timeZone: "Asia/Kolkata",
            hour12: false,
        })
        .replace(",", ""); // cleaner
}

module.exports = getISTTimestamp;
