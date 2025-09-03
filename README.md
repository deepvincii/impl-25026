# 🚀 [**Live Demo – Click Here**](https://impl-25026.vercel.app/)

---

## 🔗 Quick Links

-   🎥 [Live Demo](https://impl-25026.vercel.app/)
-   📄 [API Documentation](#api-documentation)
-   🎬 [Presentation](https://www.canva.com/design/DAGxzVkgiCU/gCqOwWH1OV-tRlm-_iWbNQ/view?utm_content=DAGxzVkgiCU&utm_campaign=designshare&utm_medium=link2&utm_source=uniquelinks&utlId=h06e2b66f62)
-   🎨 [Figma Design File](https://www.figma.com/design/NkpGITVFV4lRW93wzSWHNa/Untitled?node-id=0-1&t=oFLQLRql8wee3yCY-1)

---

## 🖥️ Running the Project (Windows / Linux)

> **Prerequisites**
>
> -   Node.js **v22+**
> -   npm **or** pnpm installed

---

### 1. Start the Microservice (Port 3001)

From the **root project folder**:

```sh
# Install dependencies
npm install   # or pnpm install

# Start microservice on port 3001
npm run start   # or pnpm start
```

---

### 2. Start the Demo EMR Server

Open a **new terminal** and navigate into the demo server folder:

```sh
cd demo-emr-vendor
```

Install dependencies:

```sh
npm install   # or pnpm install
```

Build and start the Demo EMR:

```sh
npm run build && npm run start   # or pnpm build && pnpm start
```

---

### 3. Access the Application

Open your browser and visit:

```
http://localhost:3000
```

(or the port that Next.js chooses for the Demo EMR).

---

## 📄 API Documentation

### 1. Search Endpoint

#### Search NAMASTE Term

```sh
curl http://localhost:3001/fhir/valueset/\$expansion?filter=Gal
```

#### Search ICD-11 Term

```sh
curl http://localhost:3001/fhir/valueset/\$expansion?filter=diebetes
```

---

### 2. Translate Endpoint

#### NAMASTE → ICD-11

```sh
curl -X POST http://localhost:3001/fhir/ConceptMap/\$translate \
-H "Content-Type: application/json" \
-d '{
  "source": "http://namaste-health.org/fhir/ValueSet/NAMASTE",
  "target": "http://hl7.org/fhir/sid/icd-11",
  "code": "AAE-01-Amavata"
}'
```

#### ICD-11 → NAMASTE

```sh
curl -X POST http://localhost:3001/fhir/ConceptMap/\$translate \
-H "Content-Type: application/json" \
-d '{
  "source": "http://hl7.org/fhir/sid/icd-11",
  "target": "http://namaste-health.org/fhir/ValueSet/NAMASTE",
  "code": "FA20"
}'
```

#### Translate a Non-Existent Code

```sh
curl -X POST http://localhost:3001/fhir/ConceptMap/\$translate \
-H "Content-Type: application/json" \
-d '{
  "source": "http://namaste-health.org/fhir/ValueSet/NAMASTE",
  "target": "http://hl7.org/fhir/sid/icd-11",
  "code": "NON-EXISTENT-CODE"
}'
```

---

### 3. Bundle Ingestion Endpoint

#### Ingest a FHIR Bundle (with Bearer token)

```sh
curl -X POST http://localhost:3001/fhir/bundle \
-H "Content-Type: application/json" \
-H "Authorization: Bearer demo-oauth-token" \
-d '{
  "resourceType": "Bundle",
  "entry": []
}'
```

-   Requires `Authorization: Bearer demo-oauth-token`
-   Validates that the request body is a proper FHIR `Bundle`
-   Responds with `200` if valid, otherwise `400`

---

## 🎨 Design Reference

[Figma File](https://www.figma.com/design/NkpGITVFV4lRW93wzSWHNa/Untitled?node-id=0-1&t=oFLQLRql8wee3yCY-1)
