// Database delle domande per il quiz
const quizQuestions = {
    categories: {
        general: {
            name: "Conoscenze Generali",
            icon: "fas fa-globe",
            description: "Domande su vari argomenti",
            color: "#4a6bff"
        },
        science: {
            name: "Scienza",
            icon: "fas fa-flask",
            description: "Fisica, chimica, biologia",
            color: "#28a745"
        },
        history: {
            name: "Storia",
            icon: "fas fa-landmark",
            description: "Eventi storici e personaggi",
            color: "#dc3545"
        },
        geography: {
            name: "Geografia",
            icon: "fas fa-map",
            description: "Paesi, capitali, fiumi",
            color: "#17a2b8"
        },
        sports: {
            name: "Sport",
            icon: "fas fa-futbol",
            description: "Calcio, tennis, Olimpiadi",
            color: "#ffc107"
        },
        entertainment: {
            name: "Intrattenimento",
            icon: "fas fa-film",
            description: "Cinema, musica, TV",
            color: "#e83e8c"
        },
        technology: {
            name: "Tecnologia",
            icon: "fas fa-laptop-code",
            description: "Computer, internet, programmazione",
            color: "#6f42c1"
        },
        literature: {
            name: "Letteratura",
            icon: "fas fa-book",
            description: "Autori, libri, poesie",
            color: "#20c997"
        }
    },

    questions: [
        // Categoria: Generale
        {
            id: 1,
            category: "general",
            difficulty: "easy",
            question: "Qual è la capitale dell'Italia?",
            options: ["Milano", "Roma", "Napoli", "Firenze"],
            correctAnswer: 1,
            explanation: "Roma è la capitale d'Italia dal 1871. È anche conosciuta come la Città Eterna.",
            hint: "È conosciuta come la Cità Eterna"
        },
        {
            id: 2,
            category: "general",
            difficulty: "easy",
            question: "Quanti giorni ci sono in un anno bisestile?",
            options: ["365", "366", "364", "367"],
            correctAnswer: 1,
            explanation: "Un anno bisestile ha 366 giorni, con febbraio che ha 29 giorni invece di 28.",
            hint: "Febbraio ha un giorno in più"
        },
        {
            id: 3,
            category: "general",
            difficulty: "medium",
            question: "Quale di questi non è un sistema operativo?",
            options: ["Windows", "Linux", "Photoshop", "macOS"],
            correctAnswer: 2,
            explanation: "Photoshop è un software di grafica della Adobe, non un sistema operativo.",
            hint: "È un software di editing grafico"
        },
        {
            id: 4,
            category: "general",
            difficulty: "hard",
            question: "Quale di questi elementi chimici è un gas nobile?",
            options: ["Ossigeno", "Azoto", "Argon", "Cloro"],
            correctAnswer: 2,
            explanation: "L'argon è un gas nobile, gruppo 18 della tavola periodica, noto per la sua inerzia chimica.",
            hint: "Si trova nel gruppo 18 della tavola periodica"
        },

        // Categoria: Scienza
        {
            id: 5,
            category: "science",
            difficulty: "easy",
            question: "Quale pianeta è conosciuto come il Pianeta Rosso?",
            options: ["Venere", "Marte", "Giove", "Saturno"],
            correctAnswer: 1,
            explanation: "Marte è chiamato il Pianeta Rosso a causa dell'ossido di ferro sulla sua superficie.",
            hint: "Il suo colore è dovuto all'ossido di ferro"
        },
        {
            id: 6,
            category: "science",
            difficulty: "medium",
            question: "Qual è l'elemento chimico più abbondante nell'universo?",
            options: ["Ossigeno", "Carbonio", "Idrogeno", "Elio"],
            correctAnswer: 2,
            explanation: "L'idrogeno costituisce circa il 75% della massa elementare dell'universo.",
            hint: "È l'elemento più leggero della tavola periodica"
        },
        {
            id: 7,
            category: "science",
            difficulty: "hard",
            question: "Quanti cromosomi ha una cellula umana normale?",
            options: ["23", "46", "64", "92"],
            correctAnswer: 1,
            explanation: "Le cellule umane somatiche hanno 46 cromosomi (23 coppie).",
            hint: "È un numero pari"
        },

        // Categoria: Storia
        {
            id: 8,
            category: "history",
            difficulty: "easy",
            question: "In quale anno è caduto il Muro di Berlino?",
            options: ["1987", "1989", "1991", "1993"],
            correctAnswer: 1,
            explanation: "Il Muro di Berlino cadde il 9 novembre 1989, evento che segnò la fine della Guerra Fredda.",
            hint: "Negli anni '80"
        },
        {
            id: 9,
            category: "history",
            difficulty: "medium",
            question: "Chi fu il primo presidente degli Stati Uniti?",
            options: ["Thomas Jefferson", "Abraham Lincoln", "George Washington", "John Adams"],
            correctAnswer: 2,
            explanation: "George Washington fu il primo presidente degli USA, in carica dal 1789 al 1797.",
            hint: "Il suo volto è sulla banconota da 1 dollaro"
        },

        // Categoria: Geografia
        {
            id: 10,
            category: "geography",
            difficulty: "easy",
            question: "Qual è il fiume più lungo del mondo?",
            options: ["Nilo", "Rio delle Amazzoni", "Mississippi", "Yangtze"],
            correctAnswer: 1,
            explanation: "Il Rio delle Amazzoni è il fiume più lungo del mondo con circa 6.992 km.",
            hint: "Si trova in Sud America"
        },
        {
            id: 11,
            category: "geography",
            difficulty: "medium",
            question: "Quale di questi paesi non fa parte dell'Unione Europea?",
            options: ["Svizzera", "Francia", "Germania", "Italia"],
            correctAnswer: 0,
            explanation: "La Svizzera non fa parte dell'UE, pur essendo in Europa.",
            hint: "È famosa per le banche e gli orologi"
        },

        // Categoria: Sport
        {
            id: 12,
            category: "sports",
            difficulty: "easy",
            question: "In quale sport si usa una mazza chiamata 'racchetta'?",
            options: ["Calcio", "Tennis", "Pallacanestro", "Nuoto"],
            correctAnswer: 1,
            explanation: "Nel tennis si usa una racchetta per colpire la palla.",
            hint: "Si gioca su un campo diviso da una rete"
        },
        {
            id: 13,
            category: "sports",
            difficulty: "hard",
            question: "Quanti giocatori ci sono in una squadra di baseball in campo?",
            options: ["7", "9", "11", "13"],
            correctAnswer: 1,
            explanation: "Una squadra di baseball ha 9 giocatori in campo contemporaneamente.",
            hint: "È un numero dispari"
        },

        // Categoria: Intrattenimento
        {
            id: 14,
            category: "entertainment",
            difficulty: "easy",
            question: "Chi ha diretto il film 'Titanic'?",
            options: ["Steven Spielberg", "James Cameron", "Christopher Nolan", "Martin Scorsese"],
            correctAnswer: 1,
            explanation: "James Cameron ha diretto Titanic nel 1997, film vincitore di 11 Oscar.",
            hint: "Ha anche diretto Avatar"
        },

        // Categoria: Tecnologia
        {
            id: 15,
            category: "technology",
            difficulty: "medium",
            question: "Cosa significa l'acronimo 'HTML'?",
            options: [
                "Hyper Text Markup Language",
                "High Tech Modern Language",
                "Hyper Transfer Markup Language",
                "Home Tool Markup Language"
            ],
            correctAnswer: 0,
            explanation: "HTML sta per Hyper Text Markup Language, il linguaggio di markup standard per le pagine web.",
            hint: "È il linguaggio base del web"
        },

        // Categoria: Letteratura
        {
            id: 16,
            category: "literature",
            difficulty: "medium",
            question: "Chi ha scritto 'La Divina Commedia'?",
            options: ["Francesco Petrarca", "Dante Alighieri", "Giovanni Boccaccio", "Ludovico Ariosto"],
            correctAnswer: 1,
            explanation: "Dante Alighieri scrisse la Divina Commedia tra il 1304 e il 1321.",
            hint: "L'autore è fiorentino"
        }
    ],

    // Punteggi per difficoltà
    points: {
        easy: 10,
        medium: 20,
        hard: 30
    },

    // Messaggi per i risultati
    resultMessages: {
        perfect: [
            "Perfetto! Sei un vero genio! 🧠",
            "Punteggio massimo! Impressionante! ⭐",
            "100%! Non c'è niente da aggiungere! 🏆"
        ],
        excellent: [
            "Eccellente! Conoscenze straordinarie! 🌟",
            "Fantastico! Sei davvero preparato! 💪",
            "Ottimo lavoro! Continua così! 🚀"
        ],
        good: [
            "Buon risultato! Hai solide conoscenze! 👍",
            "Ben fatto! Con un po' di studio migliorerai ancora! 📚",
            "Buona performance! Sei sulla strada giusta! 💡"
        ],
        average: [
            "Discreto! C'è spazio per migliorare! 📖",
            "Non male! Con più pratica andrai meglio! ✨",
            "Accettabile! Continua a studiare! 🎯"
        ],
        poor: [
            "Puoi fare di meglio! Non demordere! 💪",
            "C'è molto da imparare! Inizia ora! 🚀",
            "Non preoccuparti, ogni esperienza è utile! 🌱"
        ]
    }
};

// Funzione per ottenere domande filtrate
function getQuestionsByCategoryAndDifficulty(category, difficulty) {
    return quizQuestions.questions.filter(q => 
        (category === 'all' || q.category === category) &&
        (difficulty === 'all' || q.difficulty === difficulty)
    );
}

// Funzione per mescolare array (algoritmo Fisher-Yates)
function shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Funzione per ottenere statistiche categoria
function getCategoryStats(category) {
    const categoryQuestions = quizQuestions.questions.filter(q => 
        category === 'all' ? true : q.category === category
    );
    
    return {
        total: categoryQuestions.length,
        easy: categoryQuestions.filter(q => q.difficulty === 'easy').length,
        medium: categoryQuestions.filter(q => q.difficulty === 'medium').length,
        hard: categoryQuestions.filter(q => q.difficulty === 'hard').length
    };
}