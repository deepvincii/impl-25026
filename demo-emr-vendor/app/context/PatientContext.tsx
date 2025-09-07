
"use client";
import { createContext, useState, ReactNode, useContext, useEffect } from "react";

interface Patient {
  id: number;
  name: string;
  age: number;
  gender: string;
}

interface PatientContextType {
  patients: Patient[];
  selectedPatient: Patient | null;
  addPatient: (name: string, age: number, gender: string) => Promise<void>;
  deletePatient: (id: number) => Promise<void>;
  selectPatient: (patient: Patient | null) => void;
}

const PatientContext = createContext<PatientContextType | undefined>(
  undefined
);

export const PatientProvider = ({ children }: { children: ReactNode }) => {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  useEffect(() => {
    const fetchPatients = async () => {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/patients`);
      const data = await res.json();
      setPatients(data);
    };
    fetchPatients();
  }, []);

  const addPatient = async (name: string, age: number, gender: string) => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/patients`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ name, age, gender }),
      });
      if (!res.ok) {
        throw new Error('Failed to add patient');
      }
      const data = await res.json();
      setPatients((prev) => [...prev, data]);
    } catch (error) {
      console.error(error);
    }
  };

  const deletePatient = async (id: number) => {
    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/patients/${id}`, {
      method: "DELETE",
    });
    setPatients((prev) => prev.filter((p) => p.id !== id));
  };

  const selectPatient = (patient: Patient | null) => {
    setSelectedPatient(patient);
  };

  return (
    <PatientContext.Provider
      value={{
        patients,
        selectedPatient,
        addPatient,
        deletePatient,
        selectPatient,
      }}
    >
      {children}
    </PatientContext.Provider>
  );
};

export const usePatient = () => {
  const context = useContext(PatientContext);
  if (context === undefined) {
    throw new Error("usePatient must be used within a PatientProvider");
  }
  return context;
};
