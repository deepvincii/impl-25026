"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogCancel,
    AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Button } from "./ui/button";
import { Toaster, toast } from "sonner";

interface FileUploadDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export default function FileUploadDialog({
    open,
    onOpenChange,
}: FileUploadDialogProps) {
    const [file, setFile] = useState<File | null>(null);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
            setFile(acceptedFiles[0]);
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            "text/csv": [".csv"],
        },
        multiple: false,
    });

    const handleUpload = async () => {
        if (!file) {
            toast.error("Please select a file to upload.");
            return;
        }

        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch("http://localhost:3001/upload-csv", {
                method: "POST",
                body: formData,
            });

            if (response.ok) {
                toast.success("File uploaded successfully!");
                onOpenChange(false);
            } else {
                const errorText = await response.text();
                toast.error(`File upload failed: ${errorText}`);
            }
        } catch (error) {
            console.error("Error uploading file:", error);
            toast.error("An error occurred while uploading the file.");
        }
    };

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Upload CSV File</AlertDialogTitle>
                    <AlertDialogDescription>
                        Drag and drop a CSV file here, or click to select a
                        file.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-md p-8 text-center cursor-pointer ${
                        isDragActive ? "border-primary" : "border-gray-300"
                    }`}
                >
                    <input {...getInputProps()} />
                    {file ? (
                        <p>{file.name}</p>
                    ) : isDragActive ? (
                        <p>Drop the file here ...</p>
                    ) : (
                        <p className="font-medium">
                            Drag & drop or{" "}
                            <span className="text-blue-700">Choose files</span>{" "}
                            to upload
                        </p>
                    )}
                </div>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleUpload} disabled={!file}>
                        Upload
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
            <Toaster />
        </AlertDialog>
    );
}
