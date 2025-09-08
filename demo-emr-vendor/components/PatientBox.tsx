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
    const { patients, selectedPatient, deletePatient, selectPatient } =
        usePatient();
    const [search, setSearch] = React.useState("");

    const filteredPatients = patients.filter(
        (p) => p.name && p.name.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div id="patient-list-box" className=" w-full max-h-[500px] overflow-scroll dark:bg-card dark:border-border p-4 border rounded-lg">
            <div className="flex justify-between mb-4">
                <h2 className="text-lg font-bold">Patients</h2>
            </div>
            <div className="flex sticky top-0 gap-2 bg-white z-10 p-2">
                <Input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search Patients"
                    className="w-full"
                />
                <AddPatientDialog />
            </div>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-12"></TableHead>
                        <TableHead>ID</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Age</TableHead>
                        <TableHead>Gender</TableHead>
                        <TableHead>Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredPatients.map((p) => (
                        <TableRow
                            key={p.id}
                            className={`cursor-pointer hover:bg-muted/50 ${
                                selectedPatient?.id === p.id
                                    ? "bg-primary/10 border-l-4 rounded-md font-medium"
                                    : "rounded-lg"
                            }`}
                            onClick={() => selectPatient(p)}
                        >
                            <TableCell className="w-12">
                                {selectedPatient?.id === p.id ? (
                                    <div className="w-4 h-4 rounded-full bg-primary flex items-center justify-center">
                                        <div className="w-2 h-2 rounded-full bg-white"></div>
                                    </div>
                                ) : (
                                    <div className="w-4 h-4 rounded-full border-2 border-muted-foreground/30"></div>
                                )}
                            </TableCell>
                            <TableCell className="font-mono text-sm">
                                {p.id}
                            </TableCell>
                            <TableCell className="font-medium">
                                {p.name}
                            </TableCell>
                            <TableCell>{p.age}</TableCell>
                            <TableCell className="capitalize">
                                {p.gender}
                            </TableCell>
                            <TableCell>
                                <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        deletePatient(p.id);
                                    }}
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
