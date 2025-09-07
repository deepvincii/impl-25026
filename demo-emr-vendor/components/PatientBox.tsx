"use client";
import React from "react";

import { usePatient } from "../app/context/PatientContext";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import AddPatientDialog from "./AddPatientDialog";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

export function PatientBox() {
    const {
        patients,
        selectedPatient,
        deletePatient,
        selectPatient,
    } = usePatient();
    const [search, setSearch] = React.useState("");

    const filteredPatients = patients.filter((p) =>
        p.name && p.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className=" w-full dark:bg-card dark:border-border p-4 border rounded-lg">
            <div className="flex justify-between mb-4">
                <h2 className="text-lg font-bold">Patients</h2>
                <div className="flex gap-2">
                    <Input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search Patients"
                        className="w-64"
                    />
                    <AddPatientDialog />
                </div>
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Age</TableHead>
                        <TableHead>Gender</TableHead>
                        <TableHead></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredPatients.map((p) => (
                        <TableRow
                            key={p.id}
                            className={`${selectedPatient?.id === p.id ? "bg-gray-200" : ""}`}
                            onClick={() => selectPatient(p)}
                        >
                            <TableCell>{p.id}</TableCell>
                            <TableCell>{p.name}</TableCell>
                            <TableCell>{p.age}</TableCell>
                            <TableCell>{p.gender}</TableCell>
                            <TableCell>
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => deletePatient(p.id)}
                                >
                                    Delete
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    );
}
