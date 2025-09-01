## 1. Search Endpoint

### Search Namaste term

```sh
curl http://localhost:3001/fhir/valueset/\$expansion?filter=Gal
```

### Search ICD-11 term

```sh
curl http://localhost:3001/fhir/valueset/\$expansion?filter=diebetes
```

## 2. Translate Endpoint

### Translate NAMASTE to ICD-11

```sh
curl -X POST http://localhost:3001/fhir/ConceptMap/\$translate \
-H "Content-Type: application/json" \
-d '{
"source": "http://namaste-health.org/fhir/ValueSet/NAMASTE",
"target": "http://hl7.org/fhir/sid/icd-11",
"code": "AAE-01-Amavata"
}'
```

### Translate ICD-11 to NAMASTE

```sh
curl -X POST http://localhost:3001/fhir/ConceptMap/\$translate \
-H "Content-Type: application/json" \
-d '{
"source": "http://hl7.org/fhir/sid/icd-11",
"target": "http://namaste-health.org/fhir/ValueSet/NAMASTE",
"code": "FA20"
}'
```

### Translate a code that doesn't exist

```sh
curl -X POST http://localhost:3001/fhir/ConceptMap/\$translate \
-H "Content-Type: application/json" \
-d '{
  "source": "http://namaste-health.org/fhir/ValueSet/NAMASTE",
  "target": "http://hl7.org/fhir/sid/icd-11",
  "code": "NON-EXISTENT-CODE"
}'
```

#### todo

-   do i need to keep track of every generated conceptmap and codesystem

#### footer

[figma url](https://www.figma.com/design/NkpGITVFV4lRW93wzSWHNa/Untitled?node-id=0-1&t=oFLQLRql8wee3yCY-1)
