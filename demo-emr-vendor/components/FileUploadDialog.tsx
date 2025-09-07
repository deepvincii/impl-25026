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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface FileUploadDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export default function FileUploadDialog({
    open,
    onOpenChange,
}: FileUploadDialogProps) {
    const [file, setFile] = useState<File | null>(null);
    const [uploadResponse, setUploadResponse] = useState<any>(null);
    const [showResults, setShowResults] = useState(false);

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
                const data = await response.json();
                setUploadResponse(data);
                setShowResults(true);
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
        <>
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
                                <span className="text-blue-700">
                                    Choose files
                                </span>{" "}
                                to upload
                            </p>
                        )}
                    </div>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleUpload}
                            disabled={!file}
                        >
                            Upload
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
                <Toaster />
            </AlertDialog>

            <AlertDialog open={showResults} onOpenChange={setShowResults}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>FHIR Resources</AlertDialogTitle>
                        <AlertDialogDescription>
                            The following FHIR resources were generated based on
                            the uploaded data.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <Tabs defaultValue="codeSystem">
                        <TabsList>
                            <TabsTrigger value="codeSystem">
                                CodeSystem
                            </TabsTrigger>
                            <TabsTrigger value="conceptMap">
                                ConceptMap
                            </TabsTrigger>
                        </TabsList>
                        <TabsContent value="codeSystem">
                            <ScrollArea className="h-96 w-full overflow-auto">
                                <pre className="whitespace-pre-wrap break-words">
                                    {JSON.stringify(
                                        uploadResponse?.codeSystem,
                                        null,
                                        2
                                    )}
                                </pre>
                            </ScrollArea>
                        </TabsContent>
                        <TabsContent value="conceptMap">
                            <ScrollArea className="h-96 w-full overflow-auto">
                                <pre className="whitespace-pre-wrap break-words">
                                    {JSON.stringify(
                                        uploadResponse?.conceptMap,
                                        null,
                                        2
                                    )}
                                </pre>
                            </ScrollArea>
                        </TabsContent>
                    </Tabs>
                    <AlertDialogFooter>
                        <AlertDialogAction
                            onClick={() => setShowResults(false)}
                        >
                            Close
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}
