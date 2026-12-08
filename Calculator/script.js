// Calcolatrice Scientifica
document.addEventListener('DOMContentLoaded', function() {
    // ============================================
    // 1. VARIABILI E STATO DELLA CALCOLATRICE
    // ============================================
    let currentInput = '0';
    let previousInput = '';
    let operation = null;
    let shouldResetScreen = false;
    let memory = 0;
    let memoryActive = false;
    let calculationHistory = [];
    let isScientificMode = false;
    let angleMode = 'DEG'; // DEG, RAD, GRAD

    // ============================================
    // 2. SELEZIONE ELEMENTI DOM
    // ============================================
    const display = document.getElementById('display');
    const currentOperationEl = document.getElementById('current-operation');
    const historyEl = document.getElementById('history');
    const memoryIndicator = document.getElementById('memory-indicator');
    const angleModeEl = document.getElementById('angle-mode');
    const scientificFunctions = document.getElementById('scientific-functions');
    const errorModal = document.getElementById('error-modal');
    const errorMessage = document.getElementById('error-message');
    const errorOkBtn = document.getElementById('error-ok');

    // ============================================
    // 3. INIZIALIZZAZIONE
    // ============================================
    function initCalculator() {
        updateDisplay();
        setupEventListeners();
        loadFromLocalStorage();
        console.log('Calcolatrice inizializzata!');
    }

    // ============================================
    // 4. FUNZIONI DI DISPLAY
    // ============================================
    function updateDisplay() {
        // Formatta il numero per il display
        let displayValue = currentInput;
        
        // Se è un numero molto grande, usa notazione scientifica
        if (displayValue.length > 12) {
            const num = parseFloat(displayValue);
            if (!isNaN(num)) {
                displayValue = num.toExponential(6);
            }
        }
        
        // Aggiungi separatori delle migliaia
        displayValue = formatNumber(displayValue);
        
        currentOperationEl.textContent = displayValue;
        
        // Aggiorna indicatore memoria
        if (memoryActive) {
            memoryIndicator.classList.add('active');
        } else {
            memoryIndicator.classList.remove('active');
        }
        
        // Aggiorna modalità angolo
        angleModeEl.textContent = angleMode;
    }

    function formatNumber(numStr) {
        // Se contiene 'e' (notazione scientifica), non formattare
        if (numStr.includes('e')) return numStr;
        
        // Se contiene punto decimale, separa parte intera e decimale
        if (numStr.includes('.')) {
            const parts = numStr.split('.');
            const integerPart = parts[0];
            const decimalPart = parts[1];
            
            // Formatta solo la parte intera
            const formattedInteger = addThousandsSeparator(integerPart);
            return `${formattedInteger}.${decimalPart}`;
        }
        
        // Numero intero
        return addThousandsSeparator(numStr);
    }

    function addThousandsSeparator(numStr) {
        // Gestisci numeri negativi
        const isNegative = numStr.startsWith('-');
        let absoluteStr = isNegative ? numStr.substring(1) : numStr;
        
        // Non aggiungere separatori se è 0
        if (absoluteStr === '0') return numStr;
        
        // Aggiungi separatori ogni 3 cifre
        const parts = [];
        while (absoluteStr.length > 3) {
            parts.push(absoluteStr.slice(-3));
            absoluteStr = absoluteStr.slice(0, -3);
        }
        parts.push(absoluteStr);
        
        const formatted = parts.reverse().join('.');
        return isNegative ? `-${formatted}` : formatted;
    }

    function addToHistory(expression, result) {
        const historyItem = {
            expression,
            result,
            timestamp: new Date().toISOString()
        };
        
        calculationHistory.unshift(historyItem);
        
        // Mantieni solo ultime 50 operazioni
        if (calculationHistory.length > 50) {
            calculationHistory.pop();
        }
        
        updateHistoryDisplay();
        saveToLocalStorage();
    }

    function updateHistoryDisplay() {
        historyEl.innerHTML = '';
        
        calculationHistory.slice(0, 5).forEach(item => {
            const historyItem = document.createElement('div');
            historyItem.className = 'history-item';
            historyItem.innerHTML = `
                <span class="history-expression">${item.expression}</span>
                <span class="history-result">= ${item.result}</span>
            `;
            historyEl.appendChild(historyItem);
        });
    }

    // ============================================
    // 5. FUNZIONI DI CALCOLO
    // ============================================
    function calculate() {
        let result;
        const prev = parseFloat(previousInput);
        const current = parseFloat(currentInput);
        
        if (isNaN(prev) || isNaN(current)) return;
        
        try {
            switch(operation) {
                case '+':
                    result = prev + current;
                    break;
                case '-':
                    result = prev - current;
                    break;
                case '×':
                    result = prev * current;
                    break;
                case '÷':
                    if (current === 0) {
                        showError('Divisione per zero non permessa');
                        return;
                    }
                    result = prev / current;
                    break;
                case '^':
                    result = Math.pow(prev, current);
                    break;
                default:
                    return;
            }
            
            // Arrotonda per evitare errori di floating point
            result = Math.round(result * 100000000) / 100000000;
            
            // Crea stringa dell'espressione
            const expression = `${previousInput} ${operation} ${currentInput}`;
            
            // Aggiorna display con risultato
            currentInput = result.toString();
            shouldResetScreen = true;
            operation = null;
            previousInput = '';
            
            // Aggiungi alla cronologia
            addToHistory(expression, currentInput);
            
            // Feedback visivo
            display.classList.add('success');
            setTimeout(() => display.classList.remove('success'), 500);
            
        } catch (error) {
            showError('Errore nel calcolo');
            console.error('Calcolo fallito:', error);
        }
        
        updateDisplay();
    }

    function performScientificOperation(action, value = null) {
        let input = parseFloat(currentInput);
        
        if (isNaN(input)) {
            showError('Input non valido');
            return;
        }
        
        try {
            let result;
            let expression = '';
            
            switch(action) {
                case 'sqrt':
                    if (input < 0) {
                        showError('Radice quadrata di numero negativo non permessa');
                        return;
                    }
                    result = Math.sqrt(input);
                    expression = `√(${currentInput})`;
                    break;
                    
                case 'power':
                    const power = value || 2;
                    result = Math.pow(input, power);
                    expression = `(${currentInput})^${power}`;
                    break;
                    
                case 'inverse':
                    if (input === 0) {
                        showError('Divisione per zero non permessa');
                        return;
                    }
                    result = 1 / input;
                    expression = `1/(${currentInput})`;
                    break;
                    
                case 'sin':
                    result = angleMode === 'DEG' ? 
                        Math.sin(input * Math.PI / 180) : 
                        angleMode === 'RAD' ? 
                        Math.sin(input) : 
                        Math.sin(input * Math.PI / 200);
                    expression = `sin(${currentInput} ${angleMode})`;
                    break;
                    
                case 'cos':
                    result = angleMode === 'DEG' ? 
                        Math.cos(input * Math.PI / 180) : 
                        angleMode === 'RAD' ? 
                        Math.cos(input) : 
                        Math.cos(input * Math.PI / 200);
                    expression = `cos(${currentInput} ${angleMode})`;
                    break;
                    
                case 'tan':
                    // Controlla per tangente indefinita
                    const checkTan = angleMode === 'DEG' ? 
                        Math.cos(input * Math.PI / 180) : 
                        angleMode === 'RAD' ? 
                        Math.cos(input) : 
                        Math.cos(input * Math.PI / 200);
                    
                    if (Math.abs(checkTan) < 1e-10) {
                        showError('Tangente indefinita per questo angolo');
                        return;
                    }
                    
                    result = angleMode === 'DEG' ? 
                        Math.tan(input * Math.PI / 180) : 
                        angleMode === 'RAD' ? 
                        Math.tan(input) : 
                        Math.tan(input * Math.PI / 200);
                    expression = `tan(${currentInput} ${angleMode})`;
                    break;
                    
                case 'log':
                    if (input <= 0) {
                        showError('Logaritmo di numero non positivo non permesso');
                        return;
                    }
                    result = Math.log10(input);
                    expression = `log(${currentInput})`;
                    break;
                    
                case 'ln':
                    if (input <= 0) {
                        showError('Logaritmo naturale di numero non positivo non permesso');
                        return;
                    }
                    result = Math.log(input);
                    expression = `ln(${currentInput})`;
                    break;
                    
                case 'pi':
                    result = Math.PI;
                    expression = 'π';
                    break;
                    
                case 'e':
                    result = Math.E;
                    expression = 'e';
                    break;
                    
                case 'factorial':
                    if (input < 0 || !Number.isInteger(input)) {
                        showError('Fattoriale definito solo per numeri naturali');
                        return;
                    }
                    if (input > 170) {
                        showError('Numero troppo grande per il fattoriale');
                        return;
                    }
                    result = factorial(input);
                    expression = `(${currentInput})!`;
                    break;
                    
                case 'percentage':
                    result = input / 100;
                    expression = `${currentInput}%`;
                    break;
                    
                default:
                    return;
            }
            
            // Arrotonda per evitare errori di floating point
            result = Math.round(result * 100000000) / 100000000;
            
            // Aggiorna display
            previousInput = currentInput;
            currentInput = result.toString();
            
            // Aggiungi alla cronologia
            if (expression) {
                addToHistory(expression, currentInput);
            }
            
            // Feedback visivo
            display.classList.add('success');
            setTimeout(() => display.classList.remove('success'), 500);
            
        } catch (error) {
            showError('Errore nell\'operazione scientifica');
            console.error('Operazione scientifica fallita:', error);
        }
        
        updateDisplay();
    }

    function factorial(n) {
        if (n === 0 || n === 1) return 1;
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }

    // ============================================
    // 6. GESTIONE INPUT
    // ============================================
    function appendNumber(number) {
        if (currentInput === '0' || shouldResetScreen) {
            currentInput = number;
            shouldResetScreen = false;
        } else {
            // Limita la lunghezza dell'input
            if (currentInput.length < 15) {
                currentInput += number;
            }
        }
        updateDisplay();
    }

    function appendDecimal() {
        if (shouldResetScreen) {
            currentInput = '0.';
            shouldResetScreen = false;
        } else if (!currentInput.includes('.')) {
            currentInput += '.';
        }
        updateDisplay();
    }

    function chooseOperation(op) {
        if (currentInput === '') return;
        
        if (previousInput !== '' && operation !== null && !shouldResetScreen) {
            calculate();
        }
        
        operation = op;
        previousInput = currentInput;
        shouldResetScreen = true;
        
        // Aggiorna display con operazione corrente
        updateDisplay();
    }

    function clearEntry() {
        currentInput = '0';
        updateDisplay();
    }

    function clearAll() {
        currentInput = '0';
        previousInput = '';
        operation = null;
        updateDisplay();
        
        // Feedback visivo
        display.classList.add('success');
        setTimeout(() => display.classList.remove('success'), 300);
    }

    function deleteLast() {
        if (currentInput.length === 1) {
            currentInput = '0';
        } else {
            currentInput = currentInput.slice(0, -1);
        }
        updateDisplay();
    }

    function toggleSign() {
        if (currentInput.startsWith('-')) {
            currentInput = currentInput.substring(1);
        } else {
            currentInput = '-' + currentInput;
        }
        updateDisplay();
    }

    // ============================================
    // 7. GESTIONE MEMORIA
    // ============================================
    function memoryClear() {
        memory = 0;
        memoryActive = false;
        updateDisplay();
    }

    function memoryRecall() {
        if (memoryActive) {
            currentInput = memory.toString();
            updateDisplay();
        }
    }

    function memoryAdd() {
        const current = parseFloat(currentInput);
        if (!isNaN(current)) {
            memory += current;
            memoryActive = true;
            updateDisplay();
        }
    }

    function memorySubtract() {
        const current = parseFloat(currentInput);
        if (!isNaN(current)) {
            memory -= current;
            memoryActive = true;
            updateDisplay();
        }
    }

    // ============================================
    // 8. GESTIONE ERRORI
    // ============================================
    function showError(message) {
        errorMessage.textContent = message;
        errorModal.style.display = 'flex';
        
        // Feedback visivo di errore
        display.classList.add('error');
        setTimeout(() => display.classList.remove('error'), 1000);
        
        console.error('Errore calcolatrice:', message);
    }

    // ============================================
    // 9. LOCALSTORAGE
    // ============================================
    function saveToLocalStorage() {
        const data = {
            memory,
            memoryActive,
            calculationHistory,
            angleMode
        };
        localStorage.setItem('calculatorData', JSON.stringify(data));
    }

    function loadFromLocalStorage() {
        const saved = localStorage.getItem('calculatorData');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                memory = data.memory || 0;
                memoryActive = data.memoryActive || false;
                calculationHistory = data.calculationHistory || [];
                angleMode = data.angleMode || 'DEG';
                
                updateHistoryDisplay();
                updateDisplay();
            } catch (error) {
                console.error('Errore nel caricamento dati:', error);
            }
        }
    }

    // ============================================
    // 10. GESTIONE TASTIERA
    // ============================================
    function handleKeyboardInput(e) {
        // Previeni comportamento default solo per tasti che usiamo
        const key = e.key;
        
        // Numeri
        if (key >= '0' && key <= '9') {
            appendNumber(key);
            e.preventDefault();
        }
        
        // Operatori
        switch(key) {
            case '+':
                chooseOperation('+');
                e.preventDefault();
                break;
            case '-':
                chooseOperation('-');
                e.preventDefault();
                break;
            case '*':
                chooseOperation('×');
                e.preventDefault();
                break;
            case '/':
                chooseOperation('÷');
                e.preventDefault();
                break;
            case '.':
            case ',':
                appendDecimal();
                e.preventDefault();
                break;
            case 'Enter':
            case '=':
                calculate();
                e.preventDefault();
                break;
            case 'Escape':
                clearAll();
                e.preventDefault();
                break;
            case 'Backspace':
                deleteLast();
                e.preventDefault();
                break;
            case '%':
                performScientificOperation('percentage');
                e.preventDefault();
                break;
            case '(':
                handleParenthesis('(');
                e.preventDefault();
                break;
            case ')':
                handleParenthesis(')');
                e.preventDefault();
                break;
        }
        
        // Tasti funzione con Ctrl/Alt
        if (e.ctrlKey || e.altKey) {
            switch(key.toLowerCase()) {
                case 'm':
                    memoryClear();
                    e.preventDefault();
                    break;
                case 'r':
                    memoryRecall();
                    e.preventDefault();
                    break;
            }
        }
    }

    function handleParenthesis(paren) {
        // Implementazione base per parentesi
        // In una versione avanzata, gestirebbe espressioni complesse
        currentInput += paren;
        updateDisplay();
    }

    // ============================================
    // 11. SETUP EVENT LISTENERS
    // ============================================
    function setupEventListeners() {
        // ============================================
        // 11.1 BOTTONI NUMERICI
        // ============================================
        document.querySelectorAll('.btn.number[data-value]').forEach(button => {
            button.addEventListener('click', () => {
                appendNumber(button.dataset.value);
                
                // Feedback tattile
                button.classList.add('active');
                setTimeout(() => button.classList.remove('active'), 150);
            });
        });
        
        // ============================================
        // 11.2 OPERATORI
        // ============================================
        document.querySelectorAll('.btn.operator[data-action="add"]').forEach(button => {
            button.addEventListener('click', () => chooseOperation('+'));
        });
        
        document.querySelectorAll('.btn.operator[data-action="subtract"]').forEach(button => {
            button.addEventListener('click', () => chooseOperation('-'));
        });
        
        document.querySelectorAll('.btn.operator[data-action="multiply"]').forEach(button => {
            button.addEventListener('click', () => chooseOperation('×'));
        });
        
        document.querySelectorAll('.btn.operator[data-action="divide"]').forEach(button => {
            button.addEventListener('click', () => chooseOperation('÷'));
        });
        
        // ============================================
        // 11.3 BOTTONI FUNZIONE
        // ============================================
        document.querySelector('.btn[data-action="decimal"]').addEventListener('click', appendDecimal);
        document.querySelector('.btn[data-action="equals"]').addEventListener('click', calculate);
        document.querySelector('.btn[data-action="clear"]').addEventListener('click', clearAll);
        document.querySelector('.btn[data-action="clear-entry"]').addEventListener('click', clearEntry);
        document.querySelector('.btn[data-action="backspace"]').addEventListener('click', deleteLast);
        
        // ============================================
        // 11.4 FUNZIONI SCIENTIFICHE
        // ============================================
        document.querySelectorAll('.btn.sci-func').forEach(button => {
            button.addEventListener('click', () => {
                const action = button.dataset.action;
                const value = button.dataset.value;
                performScientificOperation(action, value);
            });
        });
        
        // ============================================
        // 11.5 GESTIONE MEMORIA
        // ============================================
        document.querySelector('.btn[data-action="mc"]').addEventListener('click', memoryClear);
        document.querySelector('.btn[data-action="mr"]').addEventListener('click', memoryRecall);
        document.querySelector('.btn[data-action="m-plus"]').addEventListener('click', memoryAdd);
        document.querySelector('.btn[data-action="m-minus"]').addEventListener('click', memorySubtract);
        
        // ============================================
        // 11.6 MODALITÀ SCIENTIFICA
        // ============================================
        document.querySelectorAll('.mode-btn').forEach(button => {
            button.addEventListener('click', function() {
                // Rimuovi active da tutti
                document.querySelectorAll('.mode-btn').forEach(btn => {
                    btn.classList.remove('active');
                });
                
                // Aggiungi active al cliccato
                this.classList.add('active');
                
                // Cambia modalità
                const mode = this.dataset.mode;
                isScientificMode = mode === 'scientific';
                
                if (isScientificMode) {
                    document.querySelector('.calculator-container').classList.add('scientific-mode');
                } else {
                    document.querySelector('.calculator-container').classList.remove('scientific-mode');
                }
            });
        });
        
        // ============================================
        // 11.7 CONTROLLI CRONOLOGIA
        // ============================================
        document.getElementById('clear-history').addEventListener('click', function() {
            if (calculationHistory.length > 0 && confirm('Vuoi davvero cancellare tutta la cronologia?')) {
                calculationHistory = [];
                updateHistoryDisplay();
                saveToLocalStorage();
            }
        });
        
        document.getElementById('toggle-history').addEventListener('click', function() {
            historyEl.style.display = historyEl.style.display === 'none' ? 'block' : 'none';
        });
        
        // ============================================
        // 11.8 MODAL ERRORI
        // ============================================
        errorOkBtn.addEventListener('click', function() {
            errorModal.style.display = 'none';
        });
        
        errorModal.addEventListener('click', function(e) {
            if (e.target === errorModal) {
                errorModal.style.display = 'none';
            }
        });
        
        // ============================================
        // 11.9 TASTIERA
        // ============================================
        document.addEventListener('keydown', handleKeyboardInput);
        
        // ============================================
        // 11.10 SALVATAGGIO AUTOMATICO
        // ============================================
        window.addEventListener('beforeunload', saveToLocalStorage);
        
        // ============================================
        // 11.11 PREVENZIONE CONTESTO MENU
        // ============================================
        document.addEventListener('contextmenu', function(e) {
            if (e.target.closest('.keypad')) {
                e.preventDefault();
            }
        });
    }

    // ============================================
    // 12. FUNZIONI UTILITY AGGIUNTIVE
    // ============================================
    function calculateExpression(expression) {
        // Funzione per calcolare espressioni complesse
        // Questa è una versione semplificata
        try {
            // Sostituisci × e ÷ con * e /
            let expr = expression
                .replace(/×/g, '*')
                .replace(/÷/g, '/')
                .replace(/π/g, Math.PI.toString())
                .replace(/e/g, Math.E.toString());
            
            // Usa Function constructor per valutare l'espressione
            // ATTENZIONE: Questo può essere pericoloso con input non controllato!
            // In un'app reale, usare un parser matematico sicuro
            const result = Function('"use strict"; return (' + expr + ')')();
            
            return Math.round(result * 100000000) / 100000000;
        } catch (error) {
            showError('Espressione non valida');
            return null;
        }
    }

    function toggleAngleMode() {
        const modes = ['DEG', 'RAD', 'GRAD'];
        const currentIndex = modes.indexOf(angleMode);
        angleMode = modes[(currentIndex + 1) % modes.length];
        updateDisplay();
        saveToLocalStorage();
    }

    // ============================================
    // 13. INIZIALIZZA LA CALCOLATRICE
    // ============================================
    initCalculator();
    
    // ============================================
    // 14. DEBUG E UTILITY
    // ============================================
    // Espone alcune funzioni alla console per testing
    if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
        window.calculator = {
            getState: () => ({
                currentInput,
                previousInput,
                operation,
                memory,
                memoryActive,
                calculationHistory,
                angleMode
            }),
            testCalculation: (expr) => calculateExpression(expr),
            clearAll,
            toggleAngleMode
        };
        console.log('Calcolatrice esposta come window.calculator per debugging');
    }
});