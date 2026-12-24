tailwind.config = {
    theme: {
        extend: {
            colors: {
                'poke-yellow': '#ffcb05',
                'poke-blue': '#2a75bb',
                'poke-dark': '#3c5aa6',
                'poke-red': '#e3350d',
                'poke-red-dark': '#8c2108',
                'type-fire': '#F08030',
                'type-water': '#6890F0',
                'type-grass': '#78C850',
                'type-electric': '#F8D030',
                'type-psychic': '#F85888',
                'type-normal': '#A8A878',
            },
            fontFamily: {
                pixel: ['"Press Start 2P"', 'cursive'],
                sans: ['Roboto', 'system-ui', 'sans-serif'],
            },
            boxShadow: {
                pixel: '3px 3px 0 #3c5aa6',
                'pixel-lg': '5px 5px 0 #3c5aa6',
                'pixel-red': '3px 3px 0 #8c2108',
                'pixel-red-lg': '5px 5px 0 #8c2108',
            },
        },
    },
};
