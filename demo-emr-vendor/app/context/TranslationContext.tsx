'use client';

import { createContext, useState, ReactNode, useContext } from 'react';

interface Code {
  code: string;
  display: string;
  system?: string;
}

interface TranslationContextType {
  sourceCode: Code | null;
  translatedCode: Code | null;
  loading: boolean;
  translate: (code: Code) => void;
}

const TranslationContext = createContext<TranslationContextType | undefined>(undefined);

export const TranslationProvider = ({ children }: { children: ReactNode }) => {
  const [sourceCode, setSourceCode] = useState<Code | null>(null);
  const [translatedCode, setTranslatedCode] = useState<Code | null>(null);
  const [loading, setLoading] = useState(false);

  const translate = async (codeToTranslate: Code) => {
    setLoading(true);
    setSourceCode(codeToTranslate);
    setTranslatedCode(null); // Clear previous translation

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

      if (data.parameter && data.parameter.find((p: any) => p.name === 'result')?.valueBoolean) {
        const matchParameter = data.parameter.find((p: any) => p.name === 'match');
        if (matchParameter && matchParameter.part && matchParameter.part.length > 0) {
          const firstMatch = matchParameter.part[0];
          if (firstMatch && firstMatch.part) {
            const conceptPart = firstMatch.part.find((p: any) => p.name === 'concept');
            if (conceptPart && conceptPart.valueCoding) {
              setTranslatedCode(conceptPart.valueCoding);
            }
          }
        }
      }
    } catch (error) {
      console.error('Translation failed', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <TranslationContext.Provider value={{ sourceCode, translatedCode, loading, translate }}>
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
