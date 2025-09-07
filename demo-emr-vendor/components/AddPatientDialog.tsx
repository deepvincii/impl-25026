
"use client";

import { useState } from "react";
import { usePatient } from "@/app/context/PatientContext";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "./ui/dialog";

export default function AddPatientDialog() {
    const { addPatient } = usePatient();
    const [name, setName] = useState("");
    const [age, setAge] = useState<number | undefined>();
    const [gender, setGender] = useState("");
    const [open, setOpen] = useState(false);

    const handleAddPatient = () => {
        if (name && age && gender) {
            addPatient(name, age, gender);
            setName("");
            setAge(undefined);
            setGender("");
            setOpen(false);
            toast.success("Patient added successfully!");
        } else {
            toast.error("Please fill all fields.");
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline">+ Add Patient</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add New Patient</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="col-span-4"
                            placeholder="Patient Name"
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Input
                            id="age"
                            type="number"
                            value={age || ''}
                            onChange={(e) => setAge(parseInt(e.target.value))}
                            className="col-span-4"
                            placeholder="Age"
                        />
                    </div>
                    <div className="grid grid-cols-4 items-center gap-4">
                        <Input
                            id="gender"
                            value={gender}
                            onChange={(e) => setGender(e.target.value)}
                            className="col-span-4"
                            placeholder="Gender"
                        />
                    </div>
                </div>
                <Button onClick={handleAddPatient}>Add Patient</Button>
            </DialogContent>
        </Dialog>
    );
}
