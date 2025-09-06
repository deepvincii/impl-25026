"use client";

import { useState } from "react";
import { Button } from "./ui/button";
import FileUploadDialog from "./FileUploadDialog";

export default function FileUpload() {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Button
                className="bg-[#2e7eff] hover:bg-[#2e7eff] cursor-pointer"
                onClick={() => setOpen(true)}
            >
                Upload File
            </Button>
            <FileUploadDialog open={open} onOpenChange={setOpen} />
        </>
    );
}
