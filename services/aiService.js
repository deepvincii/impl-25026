let pipeline;
const fs = require("fs");
const { parse } = require("csv-parse/sync");
const { createReadStream } = require("fs");
const { parse: parseStream } = require("csv-parse");

function cosineSimilarity(v1, v2) {
    let dotProduct = 0;
    let v1Magnitude = 0;
    let v2Magnitude = 0;

    for (let i = 0; i < v1.length; i++) {
        dotProduct += v1[i] * v2[i];
        v1Magnitude += v1[i] * v1[i];
        v2Magnitude += v2[i] * v2[i];
    }

    v1Magnitude = Math.sqrt(v1Magnitude);
    v2Magnitude = Math.sqrt(v2Magnitude);

    if (v1Magnitude === 0 || v2Magnitude === 0) {
        return 0;
    }

    return dotProduct / (v1Magnitude * v2Magnitude);
}

class AISearchService {
    static instance = null;
    model = null;
    database = [];
    isReady = false;
    batchSize = parseInt(process.env.AI_BATCH_SIZE) || 10; // Process embeddings in batches
    modelName = process.env.AI_MODEL_NAME || "Xenova/all-MiniLM-L6-v2"; // Smaller model by default
    isProcessing = false;

    static async getInstance() {
        if (this.instance === null) {
            this.instance = new AISearchService();
            await this.instance.initialize();
        }
        return this.instance;
    }

    async initialize() {
        this.isReady = false;
        this.isProcessing = true;
        console.log("Initializing AI Service: Loading embedding model...");

        // Dynamic import for ES module
        const { pipeline: pipelineImport } = await import("@xenova/transformers");
        pipeline = pipelineImport;

        this.model = await pipeline(
            "feature-extraction",
            this.modelName, // Configurable model
            { quantized: true }
        );

        console.log("Model loaded. Processing and embedding NAMASTE data in batches...");
        this.database = [];
        
        await this.processCsvInBatches("./data/NAMASTE.csv");
        
        console.log(
            `AI Service ready. ${this.database.length} records embedded.`
        );
        this.isReady = true;
        this.isProcessing = false;
    }

    async processCsvInBatches(filePath) {
        return new Promise((resolve, reject) => {
            const records = [];
            let processedCount = 0;
            
            const stream = createReadStream(filePath)
                .pipe(parseStream({
                    columns: true,
                    skip_empty_lines: true,
                    relax_column_count: true,
                }));

            stream.on('data', (record) => {
                records.push(record);
                
                // Process in batches
                if (records.length >= this.batchSize) {
                    stream.pause();
                    this.processBatch(records.splice(0, this.batchSize))
                        .then(() => {
                            processedCount += this.batchSize;
                            console.log(`Processed ${processedCount} records...`);
                            stream.resume();
                        })
                        .catch(reject);
                }
            });

            stream.on('end', async () => {
                // Process remaining records
                if (records.length > 0) {
                    try {
                        await this.processBatch(records);
                        processedCount += records.length;
                        console.log(`Processed final batch of ${records.length} records.`);
                    } catch (error) {
                        reject(error);
                        return;
                    }
                }
                resolve();
            });

            stream.on('error', reject);
        });
    }

    async processBatch(records) {
        const batchPromises = records.map(async (record) => {
            const textToEmbed = `System: ${record.System}, Name: ${record.DisplayName}, Definition: ${record.Definition}`;
            const embedding = await this.model(textToEmbed, {
                pooling: "mean",
                normalize: true,
            });

            return {
                ...record,
                embedding: Array.from(embedding.data),
            };
        });

        const batchResults = await Promise.all(batchPromises);
        this.database.push(...batchResults);
        
        // Force garbage collection if available
        if (global.gc) {
            global.gc();
        }
    }

    async reinitialize() {
        this.isReady = false;
        console.log("Reinitializing AI Service...");
        await this.initialize();
    }

    getStatus() {
        return { 
            isReady: this.isReady, 
            isProcessing: this.isProcessing,
            totalRecords: this.database.length,
            batchSize: this.batchSize
        };
    }

    async search(query, topK = 2) {
        if (!this.model) {
            throw new Error("AI Service not initialized!");
        }

        const queryEmbedding = await this.model(query, {
            pooling: "mean",
            normalize: true,
        });
        const queryVector = Array.from(queryEmbedding.data);

        const results = this.database.map((record) => {
            const confidence = cosineSimilarity(queryVector, record.embedding);
            const { embedding, ...rest } = record; // exclude embedding
            
            // Simple mapping type detection
            const mappingType = record.MappedICD11Code && record.MappedICD11Code.trim() !== '' 
                ? 'one-to-one' 
                : 'inferred';
            
            // Simple evidence
            const evidence = [];
            if (record.MappedICD11Code && record.MappedICD11Code.trim() !== '') {
                evidence.push({
                    type: 'direct_mapping',
                    content: `Direct mapping: ${record.NamasteCode} → ${record.MappedICD11Code}`,
                    source: 'NAMASTE_CSV'
                });
            }
            evidence.push({
                type: 'similarity_score',
                content: `Semantic similarity: ${(confidence * 100).toFixed(1)}%`,
                score: confidence,
                source: 'AI_INFERENCE'
            });
            
            // Simple explanation
            const explanation = mappingType === 'one-to-one' 
                ? `Direct mapping from NAMASTE CSV. High confidence (${(confidence * 100).toFixed(1)}%) based on exact code match.`
                : `AI-inferred mapping based on semantic similarity (${(confidence * 100).toFixed(1)}%). Requires clinical validation.`;
            
            return {
                confidence,
                mappingType,
                evidence,
                explanation,
                ...rest,
            };
        });

        results.sort((a, b) => b.confidence - a.confidence);
        return results.slice(0, topK);
    }


    async updateData(newData) {
        console.log("Updating AI Service with new data...");
        const records = parse(newData, {
            columns: true,
            skip_empty_lines: true,
            relax_column_count: true,
        });

        // Process new data in batches
        for (let i = 0; i < records.length; i += this.batchSize) {
            const batch = records.slice(i, i + this.batchSize);
            await this.processBatch(batch);
            console.log(`Updated batch ${Math.floor(i / this.batchSize) + 1}/${Math.ceil(records.length / this.batchSize)}`);
        }
        
        console.log(
            `AI Service updated. ${records.length} new records embedded.`
        );
    }
}

module.exports = { AISearchService };
