import React from "react";

type Props = React.SVGProps<SVGSVGElement>;

export default function BrandIcon(props: Props) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="24"
            fill="none"
            viewBox="0 0 16 24"
            {...props}
        >
            <path stroke="#E5E7EB" d="M16 24H0V0h16z"></path>
            <g clipPath="url(#clip0_2_492)">
                <path
                    fill="#9CA3AF"
                    d="M13 9.5c0 1.434-.466 2.76-1.25 3.834l3.956 3.96a1.002 1.002 0 0 1-1.415 1.415l-3.957-3.959A6.46 6.46 0 0 1 6.5 16C2.91 16 0 13.09 0 9.5S2.91 3 6.5 3 13 5.91 13 9.5M6.5 14a4.5 4.5 0 1 0 0-9.002A4.5 4.5 0 0 0 6.5 14"
                ></path>
            </g>
            <defs>
                <clipPath id="clip0_2_492">
                    <path fill="#fff" d="M0 3h16v16H0z"></path>
                </clipPath>
            </defs>
        </svg>
    );
}
