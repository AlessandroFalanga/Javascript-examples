// ============================================
// QUIZ APPLICATION - Quiz a Scelta Multipla
// ============================================
// Questo script gestisce tutta la logica del quiz interattivo
// Permette di: selezionare categorie, rispondere a domande, gestire timer, calcolare punteggi

// ============================================
// 1. ASPETTARE CHE IL DOM SIA CARICATO
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    /*
        DOMContentLoaded: evento che si scatena quando l'HTML è completamente caricato
        È il momento GIUSTO per manipolare elementi HTML perché sono già disponibili
        
        Alternativa: window.onload (aspetta anche immagini, quindi più lento)
    */

    // ============================================
    // 2. VARIABILI E STATO DEL QUIZ
    // ============================================
    
    // Stato corrente dell'applicazione: 'start', 'quiz', 'results'
    let currentState = 'start';
    
    // Categoria selezionata dall'utente (default: 'all' = tutte le categorie)
    let selectedCategory = 'all';
    
    // Difficoltà selezionata (default: 'easy')
    let selectedDifficulty = 'easy';
    
    // Array delle domande attualmente in gioco
    let currentQuestions = [];
    
    // Indice della domanda corrente (0 = prima domanda)
    let currentQuestionIndex = 0;
    
    // Punteggio totale accumulato
    let score = 0;
    
    // Numero di risposte corrette
    let correctAnswers = 0;
    
    // Timer per domanda corrente (30 secondi)
    let timer = 30;
    
    // Riferimento all'intervallo del timer (per fermarlo quando necessario)
    let timerInterval = null;
    
    // Impostazioni utente
    let isTimerEnabled = true;      // Timer attivo/non attivo
    let isSoundEnabled = true;      // Effetti sonori attivi/non attivi
    let shouldShuffle = false;      // Mescolare le domande sì/no
    
    // ============================================
    // 3. AIUTI DISPONIBILI (POWER-UPS)
    // ============================================
    let helps = {
        hint: { 
            used: 0,     // Volte usato
            max: 3,      // Massimo usi possibili
            available: true  // Se ancora disponibile
        },
        fiftyFifty: { 
            used: 0, 
            max: 1, 
            available: true 
        },
        skip: { 
            used: 0, 
            max: 2, 
            available: true 
        }
    };
    
    // ============================================
    // 4. CRONOLOGIA DELLE RISPOSTE
    // ============================================
    let answerHistory = []; // Array per tracciare tutte le risposte date
    
    // ============================================
    // 5. RECORD PERSONALI (HIGH SCORES)
    // ============================================
    let highScores = {
        general: { score: 0, date: null },
        science: { score: 0, date: null },
        history: { score: 0, date: null },
        geography: { score: 0, date: null },
        sports: { score: 0, date: null },
        entertainment: { score: 0, date: null },
        technology: { score: 0, date: null },
        literature: { score: 0, date: null }
    };
    
    // ============================================
    // 6. TEMPI DI RISPOSTA PER DOMANDA
    // ============================================
    let questionTimes = []; // Array per tracciare quanto tempo per ogni domanda

    // ============================================
    // 7. SELEZIONE ELEMENTI DOM (DOCUMENT OBJECT MODEL)
    // ============================================
    // Nota: document.getElementById() trova elementi per il loro ID unico
    
    const totalQuestionsEl = document.getElementById('total-questions');
    const totalCategoriesEl = document.getElementById('total-categories');

    // Schermate dell'applicazione
    const startScreen = document.getElementById('start-screen');
    const quizScreen = document.getElementById('quiz-screen');
    const resultsScreen = document.getElementById('results-screen');
    
    // Elementi schermata iniziale (selezione categorie/difficoltà)
    const categoriesContainer = document.getElementById('categories');
    const difficultyButtons = document.querySelectorAll('.difficulty-btn'); // Tutti i bottoni difficoltà
    const timerToggle = document.getElementById('timer-toggle');
    const soundToggle = document.getElementById('sound-toggle');
    const shuffleToggle = document.getElementById('shuffle-toggle');
    const startQuizBtn = document.getElementById('start-quiz');
    const highScoresContainer = document.getElementById('high-scores');
    
    // Elementi schermata quiz (durante il gioco)
    const progressText = document.getElementById('progress-text');
    const currentCategoryEl = document.getElementById('current-category');
    const progressFill = document.getElementById('progress-fill');
    const timerEl = document.getElementById('timer');
    const scoreEl = document.getElementById('score');
    const correctEl = document.getElementById('correct');
    const questionDifficulty = document.getElementById('question-difficulty');
    const questionPoints = document.getElementById('question-points');
    const questionText = document.getElementById('question-text');
    const questionHint = document.getElementById('question-hint');
    const optionsContainer = document.getElementById('options-container');
    const feedbackContainer = document.getElementById('feedback-container');
    const correctFeedback = document.getElementById('correct-feedback');
    const incorrectFeedback = document.getElementById('incorrect-feedback');
    const correctExplanation = document.getElementById('correct-explanation');
    const correctAnswerSpan = document.getElementById('correct-answer');
    const incorrectExplanation = document.getElementById('incorrect-explanation');
    
    // Bottoni azioni durante il quiz
    const hintBtn = document.getElementById('hint-btn');
    const fiftyFiftyBtn = document.getElementById('fifty-fifty');
    const skipBtn = document.getElementById('skip-btn');
    const nextBtn = document.getElementById('next-btn');
    
    // Elementi schermata risultati (fine quiz)
    const resultsCorrect = document.getElementById('results-correct');
    const resultsScore = document.getElementById('results-score');
    const resultsTime = document.getElementById('results-time');
    const resultsRank = document.getElementById('results-rank');
    const reviewList = document.getElementById('review-list');
    const resultsMessage = document.getElementById('results-message');
    const retryQuizBtn = document.getElementById('retry-quiz');
    const newQuizBtn = document.getElementById('new-quiz');
    const shareResultsBtn = document.getElementById('share-results');
    
    // ============================================
    // 8. ELEMENTI AUDIO PER EFFETTI SONORI
    // ============================================
    const correctSound = document.getElementById('correct-sound');
    const incorrectSound = document.getElementById('incorrect-sound');
    const clickSound = document.getElementById('click-sound');
    const timerSound = document.getElementById('timer-sound');
    const completeSound = document.getElementById('complete-sound');

    // ============================================
    // 9. INIZIALIZZAZIONE DELL'APPLICAZIONE
    // ============================================
    function initQuiz() {
        console.log('Quiz inizializzato!');
        
        // Carica i record salvati dal localStorage (memoria del browser)
        loadHighScores();
        
        // Aggiorna statistiche iniziali (numero domande/categorie)
        updateStats();
        
        // Genera le card delle categorie dinamicamente
        generateCategories();
        
        // Mostra i record personali
        generateHighScoresDisplay();
        
        // Configura tutti gli event listener (cosa succede quando si clicca/fa qualcosa)
        setupEventListeners();
        
        // Log per debugging
        console.log(`Domande disponibili: ${quizQuestions.questions.length}`);
        console.log(`Categorie disponibili: ${Object.keys(quizQuestions.categories).length}`);
    }

    // ============================================
    // 10. GESTIONE STATISTICHE E RECORD
    // ============================================
    function updateStats() {
        // Aggiorna i contatori nel footer
        totalQuestionsEl.textContent = quizQuestions.questions.length;
        totalCategoriesEl.textContent = Object.keys(quizQuestions.categories).length;
    }

    function loadHighScores() {
        // localStorage: memoria permanente del browser per salvare dati
        const saved = localStorage.getItem('quizHighScores');
        if (saved) {
            try {
                // Converti la stringa JSON in oggetto JavaScript
                highScores = JSON.parse(saved);
            } catch (error) {
                console.error('Errore nel caricamento record:', error);
            }
        }
    }

    function saveHighScores() {
        // Salva i record in localStorage come stringa JSON
        localStorage.setItem('quizHighScores', JSON.stringify(highScores));
    }

    function updateHighScore(category, newScore) {
        // Se la categoria è "all", usa "general" come chiave
        const categoryKey = category === 'all' ? 'general' : category;
        
        // Controlla se è un nuovo record (punteggio più alto del precedente)
        if (!highScores[categoryKey] || newScore > highScores[categoryKey].score) {
            // Salva nuovo record
            highScores[categoryKey] = {
                score: newScore,
                date: new Date().toISOString() // Data corrente in formato ISO
            };
            saveHighScores();
            generateHighScoresDisplay();
            return true; // È un nuovo record
        }
        return false; // Non è un nuovo record
    }

    function generateHighScoresDisplay() {
        // Svuota il contenitore dei record
        highScoresContainer.innerHTML = '';
        
        // Per ogni categoria con record > 0
        Object.entries(highScores).forEach(([category, data]) => {
            if (data.score > 0) {
                const scoreItem = document.createElement('div');
                scoreItem.className = 'score-item';
                
                // Ottieni il nome della categoria o usa "Generale"
                const categoryName = quizQuestions.categories[category]?.name || 'Generale';
                
                // Crea l'elemento HTML per il record
                scoreItem.innerHTML = `
                    <div class="score-category">${categoryName}</div>
                    <div class="score-value">${data.score}</div>
                    <div class="score-date">${new Date(data.date).toLocaleDateString('it-IT')}</div>
                `;
                
                highScoresContainer.appendChild(scoreItem);
            }
        });
        
        // Se non ci sono record, mostra un messaggio
        if (highScoresContainer.children.length === 0) {
            highScoresContainer.innerHTML = `
                <div class="no-scores">
                    <i class="fas fa-trophy"></i>
                    <p>Nessun record ancora. Gioca per crearne uno!</p>
                </div>
            `;
        }
    }

    // ============================================
    // 11. GENERAZIONE DINAMICA DELLE CATEGORIE
    // ============================================
    function generateCategories() {
        // Svuota il contenitore delle categorie
        categoriesContainer.innerHTML = '';
        
        // Aggiungi categoria "Tutte" (special case)
        const allCard = document.createElement('div');
        allCard.className = 'category-card selected'; // "selected" = selezionata di default
        allCard.dataset.category = 'all'; // Attributo data per identificare la categoria
        allCard.innerHTML = `
            <div class="category-icon">
                <i class="fas fa-star"></i>
            </div>
            <h4>Tutte le Categorie</h4>
            <div class="category-stats">
                ${quizQuestions.questions.length} domande
            </div>
        `;
        categoriesContainer.appendChild(allCard);
        
        // Aggiungi tutte le categorie dal database
        Object.entries(quizQuestions.categories).forEach(([key, category]) => {
            // Ottieni statistiche per questa categoria
            const stats = getCategoryStats(key);
            
            const categoryCard = document.createElement('div');
            categoryCard.className = 'category-card';
            categoryCard.dataset.category = key;
            categoryCard.innerHTML = `
                <div class="category-icon">
                    <i class="${category.icon}"></i>
                </div>
                <h4>${category.name}</h4>
                <div class="category-stats">
                    ${stats.total} domande
                </div>
                <div class="difficulty-stats">
                    <span class="diff-easy">${stats.easy}</span> •
                    <span class="diff-medium">${stats.medium}</span> •
                    <span class="diff-hard">${stats.hard}</span>
                </div>
            `;
            
            categoriesContainer.appendChild(categoryCard);
        });
    }

    // ============================================
    // 12. GESTIONE DEL GIOCO (LOGICA PRINCIPALE)
    // ============================================
    function startQuiz() {
        // Imposta lo stato a "quiz" (inizia il gioco)
        currentState = 'quiz';
        currentQuestionIndex = 0;
        score = 0;
        correctAnswers = 0;
        answerHistory = [];
        questionTimes = [];
        
        // Resetta gli aiuti disponibili
        helps = {
            hint: { used: 0, max: 3, available: true },
            fiftyFifty: { used: 0, max: 1, available: true },
            skip: { used: 0, max: 2, available: true }
        };
        
        // Ottieni le domande in base a categoria e difficoltà selezionate
        currentQuestions = getQuestionsByCategoryAndDifficulty(
            selectedCategory, 
            selectedDifficulty
        );
        
        // Mescola le domande se l'utente ha scelto questa opzione
        if (shouldShuffle) {
            currentQuestions = shuffleArray(currentQuestions);
        }
        
        // Limita a 10 domande (per non rendere il quiz troppo lungo)
        currentQuestions = currentQuestions.slice(0, 10);
        
        // Controlla se ci sono domande disponibili
        if (currentQuestions.length === 0) {
            alert('Nessuna domanda disponibile per la selezione corrente. Scegli un\'altra categoria o difficoltà.');
            return;
        }
        
        // Cambia schermata (da "start" a "quiz")
        switchScreen('quiz');
        
        // Carica la prima domanda
        loadQuestion();
        
        // Aggiorna lo stato dei bottoni aiuto
        updateHelpButtons();
    }

    function loadQuestion() {
        // Se abbiamo superato l'ultima domanda, termina il quiz
        if (currentQuestionIndex >= currentQuestions.length) {
            endQuiz();
            return;
        }
        
        // Ottieni la domanda corrente
        const question = currentQuestions[currentQuestionIndex];
        
        // Resetta lo stato della domanda
        questionHint.style.display = 'none';       // Nascondi suggerimento
        feedbackContainer.style.display = 'none';  // Nascondi feedback
        nextBtn.style.display = 'none';            // Nascondi bottone "prossima"
        
        // Abilita tutte le opzioni di risposta
        optionsContainer.querySelectorAll('.option').forEach(opt => {
            opt.classList.remove('selected', 'correct', 'incorrect', 'disabled');
            opt.onclick = () => selectOption(opt); // Aggiungi event listener
        });
        
        // Aggiorna metadati della domanda
        progressText.textContent = `Domanda ${currentQuestionIndex + 1}/${currentQuestions.length}`;
        currentCategoryEl.textContent = quizQuestions.categories[question.category]?.name || 'Generale';
        
        // Aggiorna la barra di progresso
        const progressPercentage = ((currentQuestionIndex + 1) / currentQuestions.length) * 100;
        progressFill.style.width = `${progressPercentage}%`;
        
        // Aggiorna il testo della domanda
        questionText.textContent = question.question;
        
        // Aggiorna difficoltà e punti
        questionDifficulty.textContent = 
            question.difficulty === 'easy' ? 'Facile' :
            question.difficulty === 'medium' ? 'Medio' : 'Difficile';
        questionDifficulty.className = `difficulty-badge ${question.difficulty}`;
        questionPoints.textContent = `+${quizQuestions.points[question.difficulty]} punti`;
        
        // Aggiorna statistiche (punteggio e risposte corrette)
        updateQuizStats();
        
        // Genera le opzioni di risposta
        generateOptions(question);
        
        // Se l'utente ha già usato un suggerimento, mostra quello per questa domanda
        if (helps.hint.used > 0) {
            questionHint.querySelector('span').textContent = question.hint;
        }
        
        // Avvia il timer per questa domanda
        startTimer();
    }

    function generateOptions(question) {
        // Svuota il contenitore delle opzioni
        optionsContainer.innerHTML = '';
        
        // Lettere per le opzioni (A, B, C, D)
        const letters = ['A', 'B', 'C', 'D'];
        
        // Per ogni opzione della domanda
        question.options.forEach((option, index) => {
            // Crea un elemento div per l'opzione
            const optionElement = document.createElement('div');
            optionElement.className = 'option';
            optionElement.dataset.index = index; // Memorizza l'indice dell'opzione
            
            // Struttura HTML dell'opzione
            optionElement.innerHTML = `
                <div class="option-letter">${letters[index]}</div>
                <div class="option-text">${option}</div>
            `;
            
            // Aggiungi event listener per quando l'opzione viene cliccata
            optionElement.onclick = () => selectOption(optionElement);
            
            // Aggiungi l'opzione al contenitore
            optionsContainer.appendChild(optionElement);
        });
    }

    function selectOption(optionElement) {
        // Se l'opzione è già selezionata o disabilitata, ignora il click
        if (optionElement.classList.contains('selected') || 
            optionElement.classList.contains('disabled')) {
            return;
        }
        
        // Ottieni l'indice dell'opzione selezionata
        const selectedIndex = parseInt(optionElement.dataset.index);
        const question = currentQuestions[currentQuestionIndex];
        const isCorrect = selectedIndex === question.correctAnswer;
        
        // Registra il tempo di risposta (30 - timer rimanente)
        questionTimes.push(30 - timer);
        
        // Ferma il timer (l'utente ha risposto)
        stopTimer();
        
        // Disabilita tutte le opzioni (per evitare cambiamenti)
        optionsContainer.querySelectorAll('.option').forEach(opt => {
            opt.classList.add('disabled');
            opt.onclick = null; // Rimuovi event listener
        });
        
        // Mostra il feedback (corretto/errato)
        showFeedback(isCorrect, selectedIndex, question);
        
        // Aggiorna punteggio se la risposta è corretta
        if (isCorrect) {
            score += quizQuestions.points[question.difficulty];
            correctAnswers++;
            playSound(correctSound); // Suono di successo
        } else {
            playSound(incorrectSound); // Suono di errore
        }
        
        // Registra la risposta nella cronologia
        answerHistory.push({
            question: question.question,
            selected: question.options[selectedIndex],
            correct: question.options[question.correctAnswer],
            isCorrect: isCorrect,
            explanation: question.explanation
        });
        
        // Mostra il bottone per passare alla prossima domanda
        nextBtn.style.display = 'inline-flex';
        
        // Aggiorna le statistiche in tempo reale
        updateQuizStats();
    }

    function showFeedback(isCorrect, selectedIndex, question) {
        // Mostra il contenitore del feedback
        feedbackContainer.style.display = 'block';
        
        // Evidenzia le opzioni corretta/errate
        optionsContainer.querySelectorAll('.option').forEach((opt, index) => {
            if (index === question.correctAnswer) {
                opt.classList.add('correct'); // Opzione corretta (verde)
            } else if (index === selectedIndex && !isCorrect) {
                opt.classList.add('incorrect'); // Opzione errata selezionata (rosso)
            }
        });
        
        // Mostra il messaggio di feedback appropriato
        if (isCorrect) {
            correctFeedback.style.display = 'flex';
            incorrectFeedback.style.display = 'none';
            correctExplanation.textContent = question.explanation;
        } else {
            correctFeedback.style.display = 'none';
            incorrectFeedback.style.display = 'flex';
            correctAnswerSpan.textContent = question.options[question.correctAnswer];
            incorrectExplanation.textContent = question.explanation;
        }
    }

    function nextQuestion() {
        // Passa alla prossima domanda
        currentQuestionIndex++;
        
        // Carica la nuova domanda
        loadQuestion();
    }

    function endQuiz() {
        // Imposta lo stato a "results" (fine quiz)
        currentState = 'results';
        
        // Ferma il timer (se ancora attivo)
        stopTimer();
        
        // Calcola il tempo medio per domanda
        const avgTime = questionTimes.length > 0 ? 
            Math.round(questionTimes.reduce((a, b) => a + b, 0) / questionTimes.length) : 0;
        
        // Aggiorna i record (controlla se è un nuovo record)
        const isNewRecord = updateHighScore(selectedCategory, score);
        
        // Cambia schermata (da "quiz" a "results")
        switchScreen('results');
        
        // Aggiorna tutti i dati nella schermata risultati
        updateResults(avgTime, isNewRecord);
        
        // Riproduci suono di completamento
        playSound(completeSound);
    }

    // ============================================
    // 13. GESTIONE TIMER
    // ============================================
    function startTimer() {
        // Se il timer è disabilitato nelle impostazioni, esci
        if (!isTimerEnabled) return;
        
        // Resetta il timer a 30 secondi
        timer = 30;
        updateTimerDisplay();
        
        // Crea un intervallo che decrementa il timer ogni secondo
        timerInterval = setInterval(() => {
            timer--;
            updateTimerDisplay();
            
            // Negli ultimi 5 secondi: avviso visivo e sonoro
            if (timer <= 5 && timer > 0) {
                timerEl.classList.add('timer-warning'); // Cambia colore a rosso
                if (isSoundEnabled) {
                    timerSound.currentTime = 0; // Resetta l'audio
                    timerSound.play().catch(e => console.log('Audio error:', e));
                }
            }
            
            // Tempo scaduto
            if (timer <= 0) {
                timeUp();
            }
        }, 1000); // Esegui ogni 1000ms (1 secondo)
    }

    function stopTimer() {
        // Se c'è un timer attivo, fermalo
        if (timerInterval) {
            clearInterval(timerInterval);
            timerInterval = null;
        }
        timerEl.classList.remove('timer-warning'); // Rimuovi avviso visivo
    }

    function updateTimerDisplay() {
        // Aggiorna il testo del timer nell'HTML
        timerEl.textContent = timer;
    }

    function timeUp() {
        // Ferma il timer
        stopTimer();
        
        // Disabilita tutte le opzioni (tempo scaduto)
        optionsContainer.querySelectorAll('.option').forEach(opt => {
            opt.classList.add('disabled');
            opt.onclick = null;
        });
        
        const question = currentQuestions[currentQuestionIndex];
        
        // Evidenzia la risposta corretta
        optionsContainer.querySelectorAll('.option').forEach((opt, index) => {
            if (index === question.correctAnswer) {
                opt.classList.add('correct');
            }
        });
        
        // Mostra feedback di tempo scaduto
        feedbackContainer.style.display = 'flex';
        correctFeedback.style.display = 'none';
        incorrectFeedback.style.display = 'flex';
        correctAnswerSpan.textContent = question.options[question.correctAnswer];
        incorrectExplanation.textContent = question.explanation + " (Tempo scaduto!)";
        
        // Registra nella cronologia come risposta errata (tempo scaduto)
        answerHistory.push({
            question: question.question,
            selected: null, // Nessuna risposta selezionata
            correct: question.options[question.correctAnswer],
            isCorrect: false,
            explanation: question.explanation + " (Tempo scaduto!)"
        });
        
        // Mostra bottone per passare alla prossima domanda
        nextBtn.style.display = 'inline-flex';
        
        // Registra tempo scaduto (30 secondi)
        questionTimes.push(30);
    }

    // ============================================
    // 14. GESTIONE AIUTI (POWER-UPS)
    // ============================================
    function useHint() {
        // Controlla se l'aiuto è ancora disponibile
        if (!helps.hint.available || helps.hint.used >= helps.hint.max) return;
        
        // Incrementa contatore usi
        helps.hint.used++;
        playSound(clickSound);
        
        // Mostra il suggerimento per la domanda corrente
        const question = currentQuestions[currentQuestionIndex];
        questionHint.querySelector('span').textContent = question.hint;
        questionHint.style.display = 'flex';
        
        // Se gli usi sono esauriti, disabilita il bottone
        if (helps.hint.used >= helps.hint.max) {
            helps.hint.available = false;
            hintBtn.disabled = true;
            hintBtn.innerHTML = '<i class="fas fa-lightbulb"></i> Esaurito';
        }
        
        // Aggiorna il testo del bottone
        updateHelpButtons();
    }

    function useFiftyFifty() {
        // Controlla disponibilità
        if (!helps.fiftyFifty.available || helps.fiftyFifty.used >= helps.fiftyFifty.max) return;
        
        helps.fiftyFifty.used++;
        playSound(clickSound);
        
        const question = currentQuestions[currentQuestionIndex];
        const options = optionsContainer.querySelectorAll('.option');
        const incorrectOptions = [];
        
        // Trova tutte le opzioni sbagliate
        for (let i = 0; i < options.length; i++) {
            if (i !== question.correctAnswer) {
                incorrectOptions.push(i);
            }
        }
        
        // Mescola le opzioni sbagliate e prendine 2
        const shuffled = shuffleArray(incorrectOptions);
        const toRemove = shuffled.slice(0, 2);
        
        // Nascondi 2 opzioni sbagliate
        toRemove.forEach(index => {
            options[index].classList.add('disabled');
            options[index].onclick = null;
            options[index].querySelector('.option-text').textContent = '???';
        });
        
        // Disabilita bottone se esaurito
        if (helps.fiftyFifty.used >= helps.fiftyFifty.max) {
            helps.fiftyFifty.available = false;
            fiftyFiftyBtn.disabled = true;
            fiftyFiftyBtn.innerHTML = '<i class="fas fa-ban"></i> Esaurito';
        }
        
        updateHelpButtons();
    }

    function useSkip() {
        // Controlla disponibilità
        if (!helps.skip.available || helps.skip.used >= helps.skip.max) return;
        
        helps.skip.used++;
        playSound(clickSound);
        
        // Salta alla prossima domanda
        stopTimer();
        nextQuestion();
        
        // Disabilita bottone se esaurito
        if (helps.skip.used >= helps.skip.max) {
            helps.skip.available = false;
            skipBtn.disabled = true;
            skipBtn.innerHTML = '<i class="fas fa-forward"></i> Esaurito';
        }
        
        updateHelpButtons();
    }

    function updateHelpButtons() {
        // Aggiorna il testo di tutti i bottoni aiuto con i rimanenti usi
        
        // Suggerimento
        hintBtn.innerHTML = `<i class="fas fa-lightbulb"></i> Suggerimento (${helps.hint.max - helps.hint.used})`;
        hintBtn.disabled = !helps.hint.available;
        
        // 50/50
        fiftyFiftyBtn.innerHTML = `<i class="fas fa-ban"></i> 50/50 (${helps.fiftyFifty.max - helps.fiftyFifty.used})`;
        fiftyFiftyBtn.disabled = !helps.fiftyFifty.available;
        
        // Salta
        skipBtn.innerHTML = `<i class="fas fa-forward"></i> Salta (${helps.skip.max - helps.skip.used})`;
        skipBtn.disabled = !helps.skip.available;
    }

    // ============================================
    // 15. GESTIONE RISULTATI (FINE QUIZ)
    // ============================================
    function updateResults(avgTime, isNewRecord) {
        // Calcola percentuale di risposte corrette
        const percentage = Math.round((correctAnswers / currentQuestions.length) * 100);
        
        // Statistiche base
        resultsCorrect.textContent = `${correctAnswers}/${currentQuestions.length}`;
        resultsScore.textContent = score;
        resultsTime.textContent = `${avgTime}s`;
        
        // Determina il rank in base alla percentuale
        let rank = '';
        let messageType = '';
        
        if (percentage === 100) {
            rank = 'Genio 🧠';
            messageType = 'perfect';
        } else if (percentage >= 80) {
            rank = 'Esperto 🌟';
            messageType = 'excellent';
        } else if (percentage >= 60) {
            rank = 'Avanzato 💪';
            messageType = 'good';
        } else if (percentage >= 40) {
            rank = 'Intermedio 📚';
            messageType = 'average';
        } else {
            rank = 'Principiante 🌱';
            messageType = 'poor';
        }
        
        // Se è un nuovo record, aggiungi indicazione
        if (isNewRecord) {
            rank += ' 🏆 (Nuovo Record!)';
        }
        
        resultsRank.textContent = rank;
        
        // Aggiorna il grafico delle performance
        updatePerformanceChart(percentage);
        
        // Genera un messaggio casuale appropriato
        generateResultMessage(messageType);
        
        // Genera la lista di revisione delle domande
        generateReview();
    }

    function updatePerformanceChart(percentage) {
        // Trova le barre del grafico
        const chartBars = document.querySelectorAll('.chart-bar');
        
        // Imposta la larghezza della barra "corrette"
        chartBars[0].style.width = `${percentage}%`;
        chartBars[0].querySelector('span').textContent = `Corrette: ${percentage}%`;
        
        // Imposta la larghezza della barra "errate"
        chartBars[1].style.width = `${100 - percentage}%`;
        chartBars[1].querySelector('span').textContent = `Errate: ${100 - percentage}%`;
    }

    function generateResultMessage(type) {
        // Ottieni l'array di messaggi per il tipo di risultato
        const messages = quizQuestions.resultMessages[type];
        
        // Scegli un messaggio casuale dall'array
        const randomMessage = messages[Math.floor(Math.random() * messages.length)];
        
        // Aggiorna l'elemento HTML con il messaggio
        resultsMessage.querySelector('p').textContent = randomMessage;
    }

    function generateReview() {
        // Svuota la lista di revisione
        reviewList.innerHTML = '';
        
        // Per ogni risposta nella cronologia
        answerHistory.forEach((item, index) => {
            // Crea un elemento di revisione
            const reviewItem = document.createElement('div');
            reviewItem.className = `review-item ${item.isCorrect ? 'correct' : 'incorrect'}`;
            
            // Popola con i dati della risposta
            reviewItem.innerHTML = `
                <div class="review-question">
                    ${index + 1}. ${item.question}
                </div>
                <div class="review-answer ${item.isCorrect ? 'correct' : 'incorrect'}">
                    ${item.selected ? 
                        `La tua risposta: ${item.selected}` : 
                        'Tempo scaduto!'}
                </div>
                <div class="review-answer correct">
                    Risposta corretta: ${item.correct}
                </div>
                ${item.explanation ? 
                    `<div class="review-explanation">${item.explanation}</div>` : 
                    ''}
            `;
            
            // Aggiungi alla lista
            reviewList.appendChild(reviewItem);
        });
    }

    // ============================================
    // 16. FUNZIONI UTILITY (AUSILIARIE)
    // ============================================
    function switchScreen(screenName) {
        // Nascondi tutte le schermate
        startScreen.classList.remove('active');
        quizScreen.classList.remove('active');
        resultsScreen.classList.remove('active');
        
        // Mostra la schermata richiesta
        switch(screenName) {
            case 'start':
                startScreen.classList.add('active');
                break;
            case 'quiz':
                quizScreen.classList.add('active');
                break;
            case 'results':
                resultsScreen.classList.add('active');
                break;
        }
    }

    function updateQuizStats() {
        // Aggiorna gli elementi HTML con punteggio e risposte corrette
        scoreEl.textContent = score;
        correctEl.textContent = correctAnswers;
    }

    function playSound(audioElement) {
        // Se i suoni sono disabilitati, esci
        if (!isSoundEnabled) return;
        
        try {
            // Riproduci l'audio
            audioElement.currentTime = 0; // Ricomincia dall'inizio
            audioElement.play().catch(e => console.log('Audio error:', e));
        } catch (error) {
            console.log('Audio playback failed:', error);
        }
    }

    // ============================================
    // 17. SETUP EVENT LISTENERS (GESTIONE EVENTI)
    // ============================================
    function setupEventListeners() {
        
        // ============================================
        // 17.1 SELEZIONE CATEGORIA
        // ============================================
        categoriesContainer.addEventListener('click', function(e) {
            // Trova la card categoria cliccata (anche se clicchi su elementi dentro)
            const categoryCard = e.target.closest('.category-card');
            if (!categoryCard) return; // Se non cliccato su una card, esci
            
            // Rimuovi "selected" da tutte le card
            categoriesContainer.querySelectorAll('.category-card').forEach(card => {
                card.classList.remove('selected');
            });
            
            // Aggiungi "selected" alla card cliccata
            categoryCard.classList.add('selected');
            selectedCategory = categoryCard.dataset.category; // Salva categoria selezionata
            
            playSound(clickSound); // Feedback sonoro
        });
        
        // ============================================
        // 17.2 SELEZIONE DIFFICOLTÀ
        // ============================================
        difficultyButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                // Rimuovi "active" da tutti i bottoni difficoltà
                difficultyButtons.forEach(b => b.classList.remove('active'));
                
                // Aggiungi "active" al bottone cliccato
                this.classList.add('active');
                selectedDifficulty = this.dataset.difficulty; // Salva difficoltà
                
                playSound(clickSound);
            });
        });
        
        // ============================================
        // 17.3 IMPOSTAZIONI QUIZ
        // ============================================
        timerToggle.addEventListener('change', function() {
            isTimerEnabled = this.checked; // true/false in base alla checkbox
        });
        
        soundToggle.addEventListener('change', function() {
            isSoundEnabled = this.checked;
        });
        
        shuffleToggle.addEventListener('change', function() {
            shouldShuffle = this.checked;
        });
        
        // ============================================
        // 17.4 BOTTONE INIZIO QUIZ
        // ============================================
        startQuizBtn.addEventListener('click', startQuiz);
        
        // ============================================
        // 17.5 AIUTI DURANTE IL QUIZ
        // ============================================
        hintBtn.addEventListener('click', useHint);
        fiftyFiftyBtn.addEventListener('click', useFiftyFifty);
        skipBtn.addEventListener('click', useSkip);
        nextBtn.addEventListener('click', nextQuestion);
        
        // ============================================
        // 17.6 BOTTONI RISULTATI
        // ============================================
        retryQuizBtn.addEventListener('click', function() {
            // Ricomincia lo stesso quiz
            startQuiz();
        });
        
        newQuizBtn.addEventListener('click', function() {
            // Torna alla schermata iniziale
            switchScreen('start');
        });
        
        shareResultsBtn.addEventListener('click', function() {
            // Testo da condividere
            const shareText = `Ho completato il quiz con punteggio ${score} e ${correctAnswers}/${currentQuestions.length} risposte corrette! 🎯`;
            
            // Se il browser supporta Web Share API
            if (navigator.share) {
                navigator.share({
                    title: 'Quiz Challenge',
                    text: shareText,
                    url: window.location.href
                }).catch(err => console.log('Error sharing:', err));
            } else {
                // Fallback: copia negli appunti
                navigator.clipboard.writeText(shareText).then(() => {
                    alert('Risultati copiati negli appunti! 📋');
                }).catch(err => {
                    alert('Condivisione non supportata. Copia manualmente: ' + shareText);
                });
            }
        });
        
        // ============================================
        // 17.7 SUPPORTO TASTIERA
        // ============================================
        document.addEventListener('keydown', function(e) {
            // Solo durante il quiz
            if (currentState === 'quiz') {
                switch(e.key) {
                    case '1':
                    case '2':
                    case '3':
                    case '4':
                        // Numeri 1-4 selezionano opzioni corrispondenti
                        const index = parseInt(e.key) - 1; // Converti 1→0, 2→1, ecc.
                        const options = optionsContainer.querySelectorAll('.option');
                        if (options[index] && !options[index].classList.contains('disabled')) {
                            selectOption(options[index]);
                        }
                        break;
                    case ' ':
                    case 'Enter':
                        // Spazio o Enter per "prossima domanda" (se visibile)
                        if (nextBtn.style.display !== 'none') {
                            nextQuestion();
                        }
                        break;
                    case 'h':
                        // 'h' per suggerimento
                        useHint();
                        break;
                    case 'f':
                        // 'f' per 50/50
                        useFiftyFifty();
                        break;
                    case 's':
                        // 's' per saltare
                        useSkip();
                        break;
                }
            }
        });
        
        // ============================================
        // 17.8 PREVENZIONE COPY/PASTE DURANTE IL QUIZ
        // ============================================
        document.addEventListener('copy', function(e) {
            if (currentState === 'quiz') {
                e.preventDefault(); // Blocca la copia
                alert('Non puoi copiare durante il quiz! 😉');
            }
        });
    }

    // ============================================
    // 18. INIZIALIZZA IL QUIZ (PUNTO DI INGRESSO)
    // ============================================
    initQuiz();
    
    // ============================================
    // 19. DEBUG E UTILITY GLOBALI (SOLO SVILUPPO)
    // ============================================
    // Espone alcune funzioni alla console per testing (solo in localhost)
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        window.quiz = {
            getState: () => ({
                currentState,
                selectedCategory,
                selectedDifficulty,
                currentQuestionIndex,
                score,
                correctAnswers,
                timer,
                helps,
                answerHistory
            }),
            loadQuestion: (index) => {
                // Carica una domanda specifica (per testing)
                if (index >= 0 && index < currentQuestions.length) {
                    currentQuestionIndex = index;
                    loadQuestion();
                }
            },
            addPoints: (points) => {
                // Aggiungi punti manualmente (per testing)
                score += points;
                updateQuizStats();
            },
            resetHelps: () => {
                // Resetta gli aiuti (per testing)
                helps = {
                    hint: { used: 0, max: 3, available: true },
                    fiftyFifty: { used: 0, max: 1, available: true },
                    skip: { used: 0, max: 2, available: true }
                };
                updateHelpButtons();
            }
        };
        console.log('Quiz esposto come window.quiz per debugging');
    }
});
// FINE del DOMContentLoaded

