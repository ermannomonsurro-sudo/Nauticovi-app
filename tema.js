// Tema "Mare di Praia" (anteprima design-libero): ridefinisce i colori di Tailwind
// usati dalle pagine pubbliche e aggiunge i due caratteri. Va caricato subito dopo cdn.tailwindcss.com.
tailwind.config = {
    theme: {
        extend: {
            fontFamily: {
                sans: ['"Figtree"', 'system-ui', 'sans-serif'],
                display: ['"Big Shoulders Display"', '"Figtree"', 'sans-serif']
            },
            colors: {
                // Onda: il turchese dell'acqua sotto costa, unico accento chiaro (testo blu notte sopra)
                onda: { DEFAULT: '#3CD6C6', 200: '#B4F0EA', 300: '#7DE5DA', 400: '#3CD6C6', 500: '#22BFAE', 600: '#149C8E' },
                // Mare della Grotta Azzurra (sostituisce il ciano)
                cyan: { 50: '#EEF8FA', 100: '#D3EEF3', 200: '#A9DDE7', 300: '#74C6D6', 400: '#3FAFC5', 500: '#1898B2', 600: '#0E7F97', 700: '#0C6779', 800: '#0B5262', 900: '#0A4250', 950: '#062A33' },
                // Neutri con una punta di mare (sostituiscono il grigio ardesia)
                slate: { 50: '#F5F8F8', 100: '#EAF0F1', 200: '#D6E0E2', 300: '#B5C4C8', 400: '#8599A0', 500: '#5E747C', 600: '#46595F', 700: '#33444A', 800: '#1F3038', 900: '#0A2430', 950: '#051820' }
            }
        }
    }
};
