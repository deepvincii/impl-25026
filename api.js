const express = require("express");
const app = express();
const port = 3000;

app.use(express.json());

app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

app.get("/", (req, res) => {
    res.json({ status: 200 });
});

app.get("/fhir/ValueSet/$expansion", (req, res) => {
    const filterTerm = req.query.filter;
    res.json({
        message: `FHIR resource response for search term: ${filterTerm}`,
    });
});

app.post("/fhir/ConceptMap/$translate", (req, res) => {
    res.json({ message: "FHIR resource response for translate" });
});

app.post("/fhir/bundle", (req, res) => {
    res.json({ message: "Ingest Bundle, verify bearer to be real" });
});

app.listen(port, () => {
    console.log(`PS:25026 listening on port ${port}`);
});
