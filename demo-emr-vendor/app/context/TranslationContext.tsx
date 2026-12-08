'use client';

import { createContext, useState, ReactNode, useContext } from 'react';

interface Code {
  code: string;
  display: string;
  system?: string;
  definition?: string;
}

interface TranslationContextType {
  sourceCode: Code | null;
  translatedCode: Code | null;
  aiSuggestion: Code | null;
  isAiRecommendation: boolean;
  loading: boolean;
  mappingType: string | null;
  translate: (code: Code) => void;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

export const TranslationProvider = ({ children }: { children: ReactNode }) => {
  const [sourceCode, setSourceCode] = useState<Code | null>(null);
  const [translatedCode, setTranslatedCode] = useState<Code | null>(null);
  const [aiSuggestion, setAiSuggestion] = useState<Code | null>(null);
  const [isAiRecommendation, setIsAiRecommendation] = useState(false);
  const [mappingType, setMappingType] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const translate = async (codeToTranslate: Code) => {
    setLoading(true);
    setSourceCode(codeToTranslate);
    setTranslatedCode(null); // Clear previous translation
    setAiSuggestion(null);
    setIsAiRecommendation(false);
    setMappingType(null);

    await new Promise(resolve => setTimeout(resolve, 1000));

    const isNamaste = codeToTranslate.system === 'https://example.org/fhir/CodeSystem/namaste';
    const source = isNamaste ? 'http://namaste-health.org/fhir/ValueSet/NAMASTE' : 'http://hl7.org/fhir/sid/icd-11';
    const target = isNamaste ? 'http://hl7.org/fhir/sid/icd-11' : 'http://namaste-health.org/fhir/ValueSet/NAMASTE';

    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/fhir/ConceptMap/$translate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          source,
          target,
          code: codeToTranslate.code,
        }),
      });

      const data = await res.json();

      // Determine if official mapping exists in this response
      let hasOfficial = false;
      if (data?.parameter && data.parameter.find((p: any) => p.name === 'result')?.valueBoolean) {
        const matchParameter = data.parameter.find((p: any) => p.name === 'match');
        const firstMatch = matchParameter?.part?.[0];
        const conceptPart = firstMatch?.part?.find((p: any) => p.name === 'concept');
        const equivalencePart = firstMatch?.part?.find((p: any) => p.name === 'equivalence');
        if (conceptPart?.valueCoding) {
          setTranslatedCode(conceptPart.valueCoding);
          setMappingType(equivalencePart?.valueCode || 'equivalent');
          hasOfficial = true;
        }
      }

      // If no official translation found, try AI suggestion for closest NAMASTE
      if (!isNamaste && !hasOfficial) {
        try {
          const aiRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/fhir/ai-search`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: codeToTranslate.display || codeToTranslate.code, topK: 1 }),
          });
          const aiData = await aiRes.json();
          const first = Array.isArray(aiData?.results) ? aiData.results[0] : null;
          if (first) {
            const suggested: Code = {
              system: 'https://example.org/fhir/CodeSystem/namaste',
              code: first.code || first.NamasteCode || first.id || 'NAMASTE-SUGGEST',
              display: first.DisplayName || first.definition || first.text || first.title || '',
            };
            // attach optional description if provided by AI
            (suggested as any).description = first.Definition || first.definition || first.description || first.snippet || undefined;
            setAiSuggestion(suggested as any);
            setIsAiRecommendation(true);
            setMappingType('broader mapping');
          }
        } catch (e) {
          // swallow AI errors silently for UX
        }
      }
    } catch (error) {
      console.error('Translation failed', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <TranslationContext.Provider value={{ sourceCode, translatedCode, aiSuggestion, isAiRecommendation, loading, mappingType, translate }}>
      {children}
    </TranslationContext.Provider>
  );
};

export const useTranslation = () => {
  const context = useContext(TranslationContext);
  if (context === undefined) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
};
