/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./app/**/*.{js,jsx,ts,tsx}",
        "./components/**/*.{js,jsx,ts,tsx}",
    ],
    presets: [require("nativewind/preset")],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#FF6B6B',
                    hover: '#EE5A5A',
                    light: '#FFE5E5',
                },
                secondary: {
                    DEFAULT: '#FFE66D',
                    hover: '#FFD93D',
                },
                accent: {
                    DEFAULT: '#4ECDC4',
                    hover: '#3DBDB5',
                },
                background: '#FFF9F0',
                surface: '#FFFFFF',
                border: {
                    DEFAULT: '#DFE6E9',
                    light: '#F0F3F4',
                },
                text: {
                    primary: '#2D3436',
                    secondary: '#636E72',
                    muted: '#B2BEC3',
                },
                success: '#00B894',
                danger: '#FF7675',
                warning: '#FDCB6E',
            },
            fontFamily: {
                sans: ['Nunito'],
                stats: ['SpaceGrotesk'],
            },
        },
    },
    plugins: [],
};
