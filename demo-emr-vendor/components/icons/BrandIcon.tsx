import React from "react";
import Image from "next/image";

type Props = React.SVGProps<SVGSVGElement>;

export default function BrandIcon(props: Props) {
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
