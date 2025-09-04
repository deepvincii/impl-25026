import React from "react";
import Image from "next/image";

export default function BrandIcon() {
    return (
        <Image
            src="/logo.png"
            alt="Logo"
            width={50}
            height={50}
            className="rounded-md"
        />
    );
}
