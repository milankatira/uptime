import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const config = [
    { ignores: [".next/", "next-env.d.ts"] },
    ...nextVitals,
    ...nextTypescript,
    {
        // Existing pages load data in effects, which these newer rules reject.
        rules: {
            "react-hooks/set-state-in-effect": "warn",
            "react-hooks/purity": "warn",
            "react-hooks/immutability": "warn",
        },
    },
];

export default config;
