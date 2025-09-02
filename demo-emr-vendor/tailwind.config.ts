/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./app/**/*.{js,ts,jsx,tsx}", // Scans all files in the app directory
        "./components/**/*.{js,ts,jsx,tsx}", // Scans all files in the components directory
        "./node_modules/flowbite/**/*.js", // Includes Flowbite components
    ],
    darkMode: "media",
};
