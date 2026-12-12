// Tema "Riviera dei Cedri" (anteprima design-libero): ridefinisce i colori di Tailwind
// usati dalle pagine pubbliche e aggiunge i due caratteri. Va caricato subito dopo cdn.tailwindcss.com.
tailwind.config = {
    theme: {
        extend: {
            fontFamily: {
                sans: ['"Atkinson Hyperlegible"', 'system-ui', 'sans-serif'],
                display: ['"Big Shoulders Display"', '"Atkinson Hyperlegible"', 'sans-serif']
            },
            colors: {
                // Cedro: il giallo-verde degli agrumi della Riviera, unico accento caldo
                cedro: { DEFAULT: '#E4EA6E', 200: '#F1F4B4', 300: '#EBEF92', 400: '#E4EA6E', 500: '#D3DA4C', 600: '#B4BB2C' },
                // Mare della Grotta Azzurra (sostituisce il ciano)
                cyan: { 50: '#EEF8FA', 100: '#D3EEF3', 200: '#A9DDE7', 300: '#74C6D6', 400: '#3FAFC5', 500: '#1898B2', 600: '#0E7F97', 700: '#0C6779', 800: '#0B5262', 900: '#0A4250', 950: '#062A33' },
                // Neutri con una punta di mare (sostituiscono il grigio ardesia)
                slate: { 50: '#F5F8F8', 100: '#EAF0F1', 200: '#D6E0E2', 300: '#B5C4C8', 400: '#8599A0', 500: '#5E747C', 600: '#46595F', 700: '#33444A', 800: '#1F3038', 900: '#0A2430', 950: '#051820' }
            }
        }
    }
};
