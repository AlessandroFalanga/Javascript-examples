// 
// ============================================
// TODO LIST APPLICATION - JavaScript
// ============================================
// Questo script gestisce tutta la logica dell'applicazione Todo List
// Contiene: gestione task, localStorage, eventi, DOM manipulation
//

// ============================================
// 1. ASPETTARE CHE IL DOM SIA CARICATO
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    /*
        EVENT LISTENER: ascolta l'evento 'DOMContentLoaded'
        
        DOMContentLoaded: evento che si scatena quando l'HTML è completamente
        caricato e parsato (senza aspettare immagini e CSS)
        
        È il momento GIUSTO per iniziare a manipolare elementi HTML,
        perché sono già disponibili nel DOM.
        
        Alternativa: window.onload = function() { ... }
        (ma onload aspetta anche immagini, quindi è più lento)
    */

    // ============================================
    // 2. VARIABILI GLOBALI DELL'APPLICAZIONE
    // ============================================
    let tasks = [];
    /*
        VARIABILE: tasks (array)
        
        Contiene TUTTE le task dell'applicazione.
        È il nostro "database" in memoria.
        
        Struttura di ogni task:
        {
            id: "abc123",          // Identificatore unico
            text: "Comprare pane", // Testo della task
            completed: false,      // Stato di completamento
            createdAt: "2023-10-15T10:30:00Z", // Data creazione
            completedAt: null      // Data completamento (se completata)
        }
        
        let: dichiarazione di variabile che PUÒ essere riassegnata.
        Usiamo let invece di var (moderno, scope più prevedibile).
    */
    
    let currentFilter = 'all';
    /*
        VARIABILE: currentFilter (string)
        
        Memorizza il filtro corrente per le task.
        Valori possibili: 'all', 'active', 'completed'
        
        Inizializzato a 'all' (mostra tutte le task).
    */
    
    let editingTaskId = null;
    /*
        VARIABILE: editingTaskId (string o null)
        
        Quando l'utente modifica una task, memorizza l'ID della task in modifica.
        Se null: nessuna task in modifica.
        Serve per sapere quale task aggiornare quando si salva la modifica.
    */

    // ============================================
    // 3. SELEZIONE ELEMENTI DOM
    // ============================================
    // Qui creiamo riferimenti agli elementi HTML che manipoleremo
    // Lo facciamo UNA VOLTA all'inizio per performance
    
    const tasksList = document.getElementById('tasks-list');
    /*
        document.getElementById(): metodo che cerca UN elemento per ID.
        
        Restituisce l'elemento con id="tasks-list" (l'<ul> dove vanno le task).
        
        const: dichiara una variabile che NON può essere riassegnata.
        Preferibile quando il riferimento non cambia (buona pratica).
    */
    
    const newTaskInput = document.getElementById('new-task-input');
    // Il campo di input per aggiungere nuove task
    
    const addTaskBtn = document.getElementById('add-task-btn');
    // Il bottone "Aggiungi" accanto all'input
    
    const filterBtns = document.querySelectorAll('.filter-btn');
    /*
        document.querySelectorAll(): cerca TUTTI gli elementi che matchano il selettore.
        
        '.filter-btn': selettore CSS che prende tutti gli elementi con classe "filter-btn".
        Restituisce una NodeList (simile a array) di 3 bottoni filtro.
    */
    
    const clearCompletedBtn = document.getElementById('clear-completed');
    // Bottone "Elimina completate"
    
    const clearAllBtn = document.getElementById('clear-all');
    // Bottone "Elimina tutte"
    
    const editModal = document.getElementById('edit-modal');
    // Il modal (finestra popup) per modificare le task
    
    const editTaskInput = document.getElementById('edit-task-input');
    // L'input dentro il modal per modificare il testo
    
    const saveEditBtn = document.getElementById('save-edit-btn');
    // Bottone "Salva" nel modal
    
    const cancelEditBtn = document.getElementById('cancel-edit-btn');
    // Bottone "Annulla" nel modal

    // ============================================
    // 4. ELEMENTI STATISTICHE
    // ============================================
    const totalTasksEl = document.getElementById('total-tasks');
    // Elemento che mostra il numero totale di task
    
    const completedTasksEl = document.getElementById('completed-tasks');
    // Elemento che mostra le task completate
    
    const pendingTasksEl = document.getElementById('pending-tasks');
    // Elemento che mostra le task in sospeso
    
    const lastSavedEl = document.getElementById('last-saved');
    // Elemento che mostra l'ultimo salvataggio
    
    const emptyState = document.getElementById('empty-state');
    // Messaggio "Nessun task" (visibile quando lista vuota)

    // ============================================
    // 5. CARICAMENTO DATI DA LOCALSTORAGE
    // ============================================
    function loadTasks() {
        /*
            FUNZIONE: loadTasks()
            
            Scopo: Caricare le task salvate dal localStorage.
            Viene chiamata all'avvio dell'applicazione.
        */
        
        const savedTasks = localStorage.getItem('todoTasks');
        /*
            localStorage: oggetto globale del browser che permette di salvare dati.
            
            getItem(): legge il valore associato a una chiave.
            'todoTasks': la chiave sotto cui abbiamo salvato le task.
            
            Restituisce:
            - La stringa JSON delle task (se esistono)
            - null (se non ci sono task salvate)
        */
        
        if (savedTasks) {
            /*
                Controllo: se savedTasks non è null/undefined/empty string...
                Cioè: se ci sono task salvate nel localStorage.
            */
            tasks = JSON.parse(savedTasks);
            /*
                JSON.parse(): converte una stringa JSON in oggetto/array JavaScript.
                
                Esempio:
                savedTasks = '[{"id":"123","text":"Task 1"}]' (stringa)
                JSON.parse(savedTasks) = [{id: "123", text: "Task 1"}] (array)
                
                Assegna l'array parsato alla variabile tasks.
            */
            updateLastSavedTime();
            // Aggiorna l'indicatore dell'ultimo salvataggio
        }
        /*
            Se non ci sono task salvate (savedTasks è falsy):
            - tasks rimane array vuoto []
            - L'app parte con lista vuota
        */
        
        renderTasks();
        // Disegna le task nell'HTML
        
        updateStats();
        // Aggiorna i contatori delle statistiche
    }

    // ============================================
    // 6. SALVATAGGIO DATI IN LOCALSTORAGE
    // ============================================
    function saveTasks() {
        /*
            FUNZIONE: saveTasks()
            
            Scopo: Salvare le task correnti nel localStorage.
            Viene chiamata ogni volta che le task cambiano.
        */
        
        localStorage.setItem('todoTasks', JSON.stringify(tasks));
        /*
            localStorage.setItem(): salva una coppia chiave-valore.
            
            'todoTasks': la chiave (nome identificativo)
            JSON.stringify(tasks): converte l'array tasks in stringa JSON.
            
            localStorage può salvare SOLO stringhe, quindi dobbiamo convertire.
        */
        
        updateLastSavedTime();
        // Aggiorna l'indicatore dell'ultimo salvataggio
    }

    function updateLastSavedTime() {
        /*
            FUNZIONE: updateLastSavedTime()
            
            Scopo: Aggiornare l'indicatore dell'ultimo salvataggio nel footer.
        */
        
        const now = new Date();
        /*
            new Date(): crea un nuovo oggetto Date con data/ora corrente.
            
            Esempio: Date = {
                getHours(): 14,
                getMinutes(): 30,
                toLocaleTimeString(): "14:30"
            }
        */
        
        const timeString = now.toLocaleTimeString('it-IT', { 
            /*
                toLocaleTimeString(): formatta l'ora secondo le convenzioni locali.
                
                'it-IT': locale italiano
                Opzioni:
                - hour: '2-digit': ore con due cifre (es: "02", "14")
                - minute: '2-digit': minuti con due cifre
                
                Esempio: "14:30"
            */
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        lastSavedEl.textContent = `Ultimo salvataggio: ${timeString}`;
        /*
            textContent: proprietà che contiene/imposta il testo di un elemento.
            
            Template literal: `testo ${variabile} testo`
            Equivalente a: "Ultimo salvataggio: " + timeString
            
            Aggiorna l'elemento HTML con il nuovo orario.
        */
    }

    // ============================================
    // 7. GENERAZIONE ID UNIVOCO PER LE TASK
    // ============================================
    function generateId() {
        /*
            FUNZIONE: generateId()
            
            Scopo: Generare un ID unico per ogni task.
            Importante per identificare le task in modo univoco.
        */
        
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
        /*
            Date.now(): numero di millisecondi dal 1 gennaio 1970.
            Esempio: 1697371200000
            
            .toString(36): converte in stringa base-36 (0-9, a-z).
            Base-36 è più corto di base-10 (decimal).
            Esempio: "1a2b3c4d"
            
            Math.random(): numero casuale tra 0 e 1 (es: 0.123456789).
            
            .toString(36).substr(2): converte in base-36 e rimuove "0." iniziale.
            
            Combinazione: timestamp + random = ID praticamente unico.
            
            Esempio risultato: "1a2b3c4d5e6f7g8h"
        */
    }

    // ============================================
    // 8. AGGIUNGI NUOVA TASK
    // ============================================
    function addTask(text) {
        /*
            FUNZIONE: addTask(text)
            
            Parametri:
            - text (string): il testo della nuova task
            
            Scopo: Creare una nuova task e aggiungerla all'array.
        */
        
        if (!text.trim()) return;
        /*
            Controllo: se il testo è vuoto o solo spazi, esce dalla funzione.
            
            text.trim(): rimuove spazi all'inizio e alla fine.
            !text.trim(): se la stringa risultante è vuota, è truthy.
            
            return: termina l'esecuzione della funzione.
            Non aggiunge task vuote.
        */
        
        const newTask = {
            /*
                Crea un nuovo OGGETTO task.
                Oggetto: collezione di coppie chiave-valore.
            */
            id: generateId(),
            // ID unico generato
            
            text: text.trim(),
            // Testo della task (rimosso spazi extra)
            
            completed: false,
            // Di default non è completata
            
            createdAt: new Date().toISOString(),
            /*
                new Date().toISOString(): data/ora corrente in formato ISO.
                Esempio: "2023-10-15T14:30:00.000Z"
                
                Utile per: ordinamento, visualizzazione data.
            */
            
            completedAt: null
            // Quando viene completata, qui metteremo la data
        };
        
        tasks.unshift(newTask);
        /*
            unshift(): metodo degli array che aggiunge un elemento ALL'INIZIO.
            
            Perché all'inizio? Perché le task nuove sono più importanti/recenti.
            Alternativa: push() aggiunge alla fine.
            
            Modifica l'array tasks originale.
        */
        
        saveTasks();
        // Salva le task aggiornate nel localStorage
        
        renderTasks();
        // Ridisegna la lista delle task nell'HTML
        
        updateStats();
        // Aggiorna le statistiche
        
        // ============================================
        // FEEDBACK VISIVO PER L'UTENTE
        // ============================================
        newTaskInput.value = '';
        // Svuota l'input (pronto per nuova task)
        
        newTaskInput.focus();
        // Rimette il focus sull'input (utile per aggiungere molte task)
        
        // ============================================
        // ANIMAZIONE BOTTONE "AGGIUNTO"
        // ============================================
        const addBtn = addTaskBtn;
        const originalText = addBtn.innerHTML;
        // Salva il contenuto originale del bottone
        
        addBtn.innerHTML = '<i class="fas fa-check"></i> Aggiunto!';
        // Cambia il testo del bottone
        
        addBtn.style.backgroundColor = '#10b981';
        // Cambia colore in verde (successo)
        
        setTimeout(() => {
            /*
                setTimeout(): esegue una funzione DOPO un ritardo.
                
                Parametri:
                - Funzione da eseguire (callback)
                - Ritardo in millisecondi (1500ms = 1.5 secondi)
            */
            addBtn.innerHTML = originalText;
            // Ripristina il testo originale
            
            addBtn.style.backgroundColor = '';
            // Ripristina il colore originale (stringa vuota = rimuove style inline)
        }, 1500);
        /*
            Dopo 1.5 secondi, il bottone torna normale.
            Feedback visivo che la task è stata aggiunta.
        */
    }

    // ============================================
    // 9. TOGGLE STATO COMPLETATO
    // ============================================
    function toggleTask(id) {
        /*
            FUNZIONE: toggleTask(id)
            
            Parametri:
            - id (string): ID della task da toggle
            
            Scopo: Cambiare lo stato di completamento di una task.
            Se era completata → diventa attiva, e viceversa.
        */
        
        const task = tasks.find(t => t.id === id);
        /*
            find(): metodo degli array che cerca un elemento.
            
            t => t.id === id: funzione callback che viene eseguita per ogni task.
            Restituisce la prima task dove t.id è uguale all'id passato.
            
            Se trova la task, la restituisce.
            Se non la trova, restituisce undefined.
        */
        
        if (task) {
            // Se la task esiste (non undefined)
            task.completed = !task.completed;
            /*
                !task.completed: operatore NOT logico.
                
                Se task.completed = true → !true = false
                Se task.completed = false → !false = true
                
                Inverte il valore booleano.
            */
            
            task.completedAt = task.completed ? new Date().toISOString() : null;
            /*
                Operatore ternario: condizione ? valoreSeVero : valoreSeFalso
                
                Se task.completed è true:
                - task.completedAt = data corrente (quando è stata completata)
                
                Se task.completed è false:
                - task.completedAt = null (non è completata)
            */
            
            saveTasks();
            // Salva le modifiche
            
            renderTasks();
            // Ridisegna la lista
            
            updateStats();
            // Aggiorna statistiche
            
            // ============================================
            // SUONO DI COMPLETAMENTO (opzionale)
            // ============================================
            if (task.completed) {
                playCompletionSound();
            }
        }
    }

    function playCompletionSound() {
        /*
            FUNZIONE: playCompletionSound()
            
            Scopo: Riprodurre un suono quando una task è completata.
            Usa Web Audio API (supporto moderno dei browser).
        */
        
        // Crea un contesto audio (se supportato)
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        /*
            AudioContext: interfaccia per generare e processare audio.
            
            window.AudioContext: standard moderno
            window.webkitAudioContext: fallback per Safari vecchio
            
            new: crea una nuova istanza del contesto audio.
        */
        
        const oscillator = audioContext.createOscillator();
        /*
            createOscillator(): crea un generatore di onde sonore.
            Può generare: sine wave, square wave, triangle wave, sawtooth.
        */
        
        const gainNode = audioContext.createGain();
        /*
            createGain(): crea un nodo di guadagno (volume).
            Permette di controllare il volume del suono.
        */
        
        oscillator.connect(gainNode);
        // Collega l'oscillatore al nodo volume
        
        gainNode.connect(audioContext.destination);
        // Collega il nodo volume all'output (altoparlanti)
        
        oscillator.frequency.value = 800;
        // Frequenza: 800Hz (tono medio-alto, piacevole)
        
        oscillator.type = 'sine';
        // Tipo di onda: sine (sinusoidale, suono puro)
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        // Volume iniziale: 0.3 (30%)
        
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
        /*
            exponentialRampToValueAtTime(): transizione esponenziale del volume.
            
            Da 0.3 a 0.01 in 0.5 secondi.
            Crea effetto "fade out" (si affievolisce gradualmente).
        */
        
        oscillator.start();
        // Inizia a produrre il suono
        
        oscillator.stop(audioContext.currentTime + 0.5);
        // Ferma dopo 0.5 secondi
        
        /*
            Risultato: un "beep" di 0.5 secondi che si affievolisce.
            Feedback uditivo per completamento task.
        */
    }

    // ============================================
    // 10. MODIFICA TESTO TASK
    // ============================================
    function editTask(id, newText) {
        /*
            FUNZIONE: editTask(id, newText)
            
            Parametri:
            - id (string): ID della task da modificare
            - newText (string): nuovo testo della task
            
            Scopo: Cambiare il testo di una task esistente.
        */
        
        if (!newText.trim()) return;
        // Se il nuovo testo è vuoto, non fa nulla
        
        const task = tasks.find(t => t.id === id);
        // Trova la task con l'ID specificato
        
        if (task) {
            task.text = newText.trim();
            // Aggiorna il testo della task
            
            saveTasks();
            // Salva
            
            renderTasks();
            // Ridisegna
        }
    }

    // ============================================
    // 11. ELIMINA TASK
    // ============================================
    function deleteTask(id) {
        /*
            FUNZIONE: deleteTask(id)
            
            Parametri:
            - id (string): ID della task da eliminare
            
            Scopo: Rimuovere una task dall'array.
        */
        
        // ============================================
        // CONFERMA ELIMINAZIONE
        // ============================================
        if (!confirm('Sei sicuro di voler eliminare questa task?')) {
            /*
                confirm(): mostra un popup di conferma con OK/Cancel.
                
                Restituisce:
                - true se l'utente clicca OK
                - false se l'utente clicca Cancel
                
                Se false (Cancel), esce dalla funzione con return.
            */
            return;
        }
        
        tasks = tasks.filter(task => task.id !== id);
        /*
            filter(): metodo degli array che crea un NUOVO array.
            
            task => task.id !== id: funzione callback.
            Inclusa nel nuovo array solo se task.id NON è uguale all'id.
            
            In pratica: rimuove la task con l'ID specificato.
            
            tasks = ... : riassegna l'array filtrato alla variabile tasks.
        */
        
        saveTasks();
        // Salva
        
        renderTasks();
        // Ridisegna
        
        updateStats();
        // Aggiorna statistiche
    }

    // ============================================
    // 12. RENDER LISTA TASK (HTML)
    // ============================================
    function renderTasks() {
        /*
            FUNZIONE: renderTasks()
            
            Scopo: Disegnare le task nell'HTML.
            Crea elementi DOM per ogni task e li aggiunge alla lista.
        */
        
        // ============================================
        // 12.1 FILTRA LE TASK
        // ============================================
        let filteredTasks = tasks;
        // Inizialmente: tutte le task
        
        switch(currentFilter) {
            /*
                switch: istruzione condizionale per valori multipli.
                Più leggibile di if/else if/else quando ci sono molte condizioni.
            */
            case 'active':
                /*
                    case: se currentFilter è 'active'
                */
                filteredTasks = tasks.filter(task => !task.completed);
                /*
                    filter(): solo task NON completate (active)
                    !task.completed: true se task.completed è false
                */
                break;
                /*
                    break: esce dallo switch
                    Importante! Senza break, eseguirebbe anche i case successivi.
                */
                
            case 'completed':
                filteredTasks = tasks.filter(task => task.completed);
                // Solo task completate
                break;
                
            case 'all':
            default:
                /*
                    default: caso di default (se nessun case matcha)
                    Qui è ridondante perché filteredTasks è già tasks,
                    ma è buona pratica per chiarezza.
                */
                filteredTasks = tasks;
                // Tutte le task
        }
        
        // ============================================
        // 12.2 SVUOTA LA LISTA
        // ============================================
        tasksList.innerHTML = '';
        /*
            innerHTML: proprietà che contiene/setta l'HTML dentro un elemento.
            
            Assegnando stringa vuota: rimuove TUTTI i figli dell'elemento.
            
            Alternativa: while(tasksList.firstChild) tasksList.removeChild(...)
            Ma innerHTML è più performante per svuotare.
        */
        
        // ============================================
        // 12.3 GESTISCI STATO VUOTO
        // ============================================
        if (filteredTasks.length === 0) {
            /*
                Se non ci sono task dopo il filtraggio...
            */
            emptyState.style.display = 'block';
            // Mostra il messaggio "Nessun task"
            
            tasksList.appendChild(emptyState);
            // Aggiunge il messaggio alla lista
            
            // ============================================
            // PERSONALIZZA MESSAGGIO IN BASE AL FILTRO
            // ============================================
            const emptyTitle = emptyState.querySelector('h3');
            const emptyText = emptyState.querySelector('p');
            
            if (currentFilter === 'active') {
                emptyTitle.textContent = 'Nessuna task attiva';
                emptyText.textContent = 'Tutte le task sono completate!';
            } else if (currentFilter === 'completed') {
                emptyTitle.textContent = 'Nessuna task completata';
                emptyText.textContent = 'Completa alcune task per vederle qui';
            } else {
                emptyTitle.textContent = 'Nessun task ancora';
                emptyText.textContent = 'Aggiungi la tua prima task usando il campo sopra!';
            }
        } else {
            /*
                Se ci sono task...
            */
            emptyState.style.display = 'none';
            // Nasconde il messaggio "Nessun task"
            
            // ============================================
            // 12.4 AGGIUNGI OGNI TASK ALLA LISTA
            // ============================================
            filteredTasks.forEach(task => {
                /*
                    forEach(): esegue una funzione per ogni elemento dell'array.
                    
                    task => { ... }: funzione arrow che riceve ogni task.
                */
                const taskElement = createTaskElement(task);
                // Crea l'elemento HTML per questa task
                
                tasksList.appendChild(taskElement);
                // Aggiunge l'elemento alla lista
            });
        }
    }

    // ============================================
    // 13. CREA ELEMENTO TASK (HTML)
    // ============================================
    function createTaskElement(task) {
        /*
            FUNZIONE: createTaskElement(task)
            
            Parametri:
            - task (object): oggetto task
            
            Scopo: Creare l'elemento HTML per una singola task.
            Restituisce un <li> completo con tutti i listener.
        */
        
        // ============================================
        // 13.1 CREA ELEMENTO <li>
        // ============================================
        const li = document.createElement('li');
        /*
            document.createElement(): crea un nuovo elemento HTML.
            
            'li': tipo di elemento (list item).
            Il nuovo elemento non è ancora nel DOM.
        */
        
        li.className = `task-item ${task.completed ? 'completed' : ''}`;
        /*
            className: proprietà che imposta le classi CSS.
            
            Template literal con operatore ternario:
            - Se task.completed è true: "task-item completed"
            - Se task.completed è false: "task-item"
            
            La classe "completed" servirà per lo stile CSS (barrato, opaco).
        */
        
        li.dataset.id = task.id;
        /*
            dataset: proprietà che accede agli attributi data-*.
            
            dataset.id = task.id crea: <li data-id="abc123">
            
            Utile per: memorizzare l'ID dell'elemento nel DOM.
            Poi JavaScript può leggerlo.
        */
        
        // ============================================
        // 13.2 FORMATA DATA E ORA
        // ============================================
        const taskDate = new Date(task.createdAt);
        // Converte la stringa ISO in oggetto Date
        
        const dateString = taskDate.toLocaleDateString('it-IT', {
            /*
                toLocaleDateString(): formatta la data secondo le convenzioni locali.
                
                'it-IT': formato italiano
                Opzioni:
                - day: 'numeric': giorno come numero (15)
                - month: 'short': mese abbreviato (ott)
            */
            day: 'numeric',
            month: 'short'
        });
        // Esempio: "15 ott"
        
        const timeString = taskDate.toLocaleTimeString('it-IT', {
            hour: '2-digit',
            minute: '2-digit'
        });
        // Esempio: "14:30"
        
        // ============================================
        // 13.3 IMPOSTA L'HTML INTERNO
        // ============================================
        li.innerHTML = `
            <div class="task-checkbox ${task.completed ? 'checked' : ''}">
                ${task.completed ? '<i class="fas fa-check"></i>' : ''}
            </div>
            <div class="task-text">${escapeHtml(task.text)}</div>
            <div class="task-meta">
                <small>${dateString} ${timeString}</small>
            </div>
            <div class="task-actions">
                <button class="task-btn edit-btn" title="Modifica">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="task-btn delete-btn" title="Elimina">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        /*
            innerHTML: imposta l'HTML interno dell'elemento.
            
            Template literal con:
            1. Checkbox (con classe 'checked' se completata)
            2. Testo della task (escapato per sicurezza)
            3. Data/ora di creazione
            4. Bottoni azioni (modifica/elimina)
            
            Nota: ${escapeHtml(task.text)} - IMPORTANTE per sicurezza!
        */
        
        // ============================================
        // 13.4 SELEZIONA SOTTO-ELEMENTI
        // ============================================
        const checkbox = li.querySelector('.task-checkbox');
        // La checkbox dentro questa task
        
        const taskText = li.querySelector('.task-text');
        // Il testo della task
        
        const editBtn = li.querySelector('.edit-btn');
        // Bottone modifica
        
        const deleteBtn = li.querySelector('.delete-btn');
        // Bottone elimina
        
        // ============================================
        // 13.5 AGGIUNGI EVENT LISTENERS
        // ============================================
        checkbox.addEventListener('click', () => toggleTask(task.id));
        /*
            addEventListener(): aggiunge un listener per un evento.
            
            'click': evento click del mouse (o tap su mobile)
            () => toggleTask(task.id): funzione arrow che chiama toggleTask
            
            Quando si clicca la checkbox: toggle dello stato completato.
        */
        
        taskText.addEventListener('click', () => toggleTask(task.id));
        // Anche cliccando sul testo: toggle
        
        // Doppio click per modificare
        taskText.addEventListener('dblclick', () => openEditModal(task.id, task.text));
        /*
            'dblclick': evento doppio click
            
            Apre il modal di modifica con l'ID e testo corrente.
        */
        
        editBtn.addEventListener('click', (e) => {
            /*
                e: parametro dell'evento (Event object)
            */
            e.stopPropagation();
            /*
                stopPropagation(): ferma la propagazione dell'evento.
                
                Senza: il click sul bottone si propagherebbe al taskText,
                che chiamerebbe toggleTask (completamento).
                
                Con: solo modifica, nessun toggle.
            */
            openEditModal(task.id, task.text);
        });
        
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteTask(task.id);
        });
        
        return li;
        // Restituisce l'elemento <li> completo
    }

    // ============================================
    // 14. ESCAPE HTML (SICUREZZA)
    // ============================================
    function escapeHtml(text) {
        /*
            FUNZIONE: escapeHtml(text)
            
            Parametri:
            - text (string): testo da "sanitizzare"
            
            Scopo: Prevenire XSS (Cross-Site Scripting) attacks.
            
            Se l'utente scrive: <script>malicious()</script> in una task,
            senza escape, sarebbe eseguito come codice!
            
            Con escape: &lt;script&gt;malicious()&lt;/script&gt; (solo testo)
        */
        
        const div = document.createElement('div');
        // Crea un elemento temporaneo
        
        div.textContent = text;
        /*
            textContent: imposta il testo come CONTENUTO TESTO, non HTML.
            
            Differenza con innerHTML:
            - innerHTML: "<b>test</b>" → testo in grassetto
            - textContent: "<b>test</b>" → stringa letterale "<b>test</b>"
            
            textContent automaticamente "escapa" i caratteri speciali HTML.
        */
        
        return div.innerHTML;
        /*
            innerHTML ora contiene il testo "escapato".
            
            Esempio:
            Input: "<script>alert('xss')</script>"
            Output: "&lt;script&gt;alert('xss')&lt;/script&gt;"
            
            Diventa testo innocuo, non codice eseguibile.
        */
    }

    // ============================================
    // 15. AGGIORNA STATISTICHE
    // ============================================
    function updateStats() {
        /*
            FUNZIONE: updateStats()
            
            Scopo: Calcolare e aggiornare i contatori delle statistiche.
        */
        
        const total = tasks.length;
        // Lunghezza dell'array = numero totale di task
        
        const completed = tasks.filter(task => task.completed).length;
        // Numero di task completate
        
        const pending = total - completed;
        // Task in sospeso = totali - completate
        
        // ============================================
        // ANIMA I CONTATORI
        // ============================================
        animateCounter(totalTasksEl, total);
        animateCounter(completedTasksEl, completed);
        animateCounter(pendingTasksEl, pending);
        
        // ============================================
        // AGGIORNA TITOLO PAGINA
        // ============================================
        document.title = pending > 0 
            ? `(${pending}) Todo List - Gestione Task`
            : 'Todo List - Gestione Task';
        /*
            document.title: proprietà che imposta il titolo della pagina (tab browser).
            
            Se ci sono task pendenti: mostra il numero tra parentesi.
            Esempio: "(3) Todo List - Gestione Task"
            
            Utile per: vedere rapidamente task pendenti senza aprire la tab.
        */
    }

    function animateCounter(element, target) {
        /*
            FUNZIONE: animateCounter(element, target)
            
            Parametri:
            - element (HTMLElement): elemento da animare
            - target (number): valore finale
            
            Scopo: Animare il cambio di numero (es: 0 → 15 con incrementi).
        */
        
        const current = parseInt(element.textContent) || 0;
        /*
            parseInt(): converte stringa in numero intero.
            
            element.textContent: testo attuale dell'elemento (es: "15")
            
            || 0: se parseInt restituisce NaN (Not a Number), usa 0.
            Caso iniziale: element.textContent = "0" o non numerico.
        */
        
        const increment = target > current ? 1 : -1;
        /*
            Operatore ternario:
            - Se target > current: increment = 1 (aumenta)
            - Altrimenti: increment = -1 (diminuisce)
        */
        
        let count = current;
        // Contatore corrente
        
        const timer = setInterval(() => {
            /*
                setInterval(): esegue una funzione OGNI X millisecondi.
                
                Qui: ogni 20ms (50 volte al secondo)
            */
            count += increment;
            // Aumenta/diminuisce il contatore
            
            element.textContent = count;
            // Aggiorna il testo dell'elemento
            
            if ((increment > 0 && count >= target) || 
                (increment < 0 && count <= target)) {
                /*
                    Condizione di stop:
                    - Se stiamo incrementando E abbiamo raggiunto/superato il target
                    - OPPURE stiamo decrementando E abbiamo raggiunto/sceso sotto il target
                */
                element.textContent = target;
                // Imposta il valore esatto
                
                clearInterval(timer);
                /*
                    clearInterval(): ferma l'esecuzione ripetuta.
                    Importante per non sprecare risorse del browser.
                */
            }
        }, 20);
        // Esegue ogni 20ms
    }

    // ============================================
    // 16. GESTIONE FILTRI
    // ============================================
    filterBtns.forEach(btn => {
        /*
            forEach sui bottoni filtro
        */
        btn.addEventListener('click', function() {
            /*
                function(): usa function normale (non arrow) per avere this.
                this si riferisce al bottone cliccato.
                
                Con arrow function: this sarebbe l'oggetto window.
            */
            
            // ============================================
            // RIMUOVI 'active' DA TUTTI I BOTTONI
            // ============================================
            filterBtns.forEach(b => b.classList.remove('active'));
            /*
                classList.remove(): rimuove una classe CSS.
                
                Per ogni bottone filtro, rimuove la classe 'active'.
            */
            
            // ============================================
            // AGGIUNGI 'active' AL BOTTONE CLICCATO
            // ============================================
            this.classList.add('active');
            // this = bottone cliccato
            
            // ============================================
            // IMPOSTA FILTRO CORRENTE
            // ============================================
            currentFilter = this.dataset.filter;
            /*
                dataset.filter: legge l'attributo data-filter.
                
                Esempio: <button data-filter="active"> → "active"
            */
            
            // ============================================
            // RIDISEGNA LE TASK (CON FILTRO APPLICATO)
            // ============================================
            renderTasks();
        });
    });

    // ============================================
    // 17. AZIONI DI MASSA
    // ============================================
    clearCompletedBtn.addEventListener('click', function() {
        /*
            Bottone "Elimina completate"
        */
        
        const completedCount = tasks.filter(t => t.completed).length;
        // Conta quante task sono completate
        
        if (completedCount === 0) {
            // Se non ci sono task completate...
            alert('Non ci sono task completate da eliminare!');
            return;
        }
        
        if (confirm(`Sei sicuro di voler eliminare ${completedCount} task completate?`)) {
            /*
                Template literal con variabile:
                `Sei sicuro... ${completedCount} ...?`
                
                completedCount = numero (es: 3)
                Risultato: "Sei sicuro di voler eliminare 3 task completate?"
            */
            tasks = tasks.filter(task => !task.completed);
            // Tiene solo le task NON completate
            
            saveTasks();
            renderTasks();
            updateStats();
        }
    });

    clearAllBtn.addEventListener('click', function() {
        /*
            Bottone "Elimina tutte"
        */
        
        if (tasks.length === 0) {
            alert('La lista è già vuota!');
            return;
        }
        
        if (confirm('Sei sicuro di voler eliminare TUTTE le task?')) {
            tasks = [];
            // Array vuoto
            
            saveTasks();
            renderTasks();
            updateStats();
        }
    });

    // ============================================
    // 18. MODAL DI MODIFICA
    // ============================================
    function openEditModal(id, currentText) {
        /*
            FUNZIONE: openEditModal(id, currentText)
            
            Parametri:
            - id (string): ID della task da modificare
            - currentText (string): testo corrente della task
            
            Scopo: Aprire il modal di modifica con il testo corrente.
        */
        
        editingTaskId = id;
        // Memorizza l'ID della task in modifica
        
        editTaskInput.value = currentText;
        // Pre-compila l'input con il testo corrente
        
        editModal.style.display = 'flex';
        /*
            Mostra il modal cambiando display da 'none' a 'flex'
            
            Nel CSS: .modal { display: none; }
            Qui: .modal { display: flex; }
        */
        
        editTaskInput.focus();
        // Mette il focus sull'input (utente può subito scrivere)
        
        editTaskInput.select();
        /*
            select(): seleziona tutto il testo nell'input.
            
            Utile per: sostituire rapidamente il testo.
        */
    }

    function closeEditModal() {
        /*
            FUNZIONE: closeEditModal()
            
            Scopo: Chiudere il modal di modifica.
        */
        
        editModal.style.display = 'none';
        // Nasconde il modal
        
        editingTaskId = null;
        // Resetta l'ID della task in modifica
        
        editTaskInput.value = '';
        // Svuota l'input
    }

    // ============================================
    // 18.1 EVENT LISTENERS PER IL MODAL
    // ============================================
    saveEditBtn.addEventListener('click', function() {
        /*
            Bottone "Salva" nel modal
        */
        
        if (editingTaskId) {
            // Se c'è una task in modifica...
            editTask(editingTaskId, editTaskInput.value);
            // Salva le modifiche
            
            closeEditModal();
            // Chiude il modal
        }
    });

    cancelEditBtn.addEventListener('click', closeEditModal);
    // Bottone "Annulla": semplicemente chiude il modal

    // ============================================
    // 18.2 CHIUDI MODAL CON ESC
    // ============================================
    document.addEventListener('keydown', function(e) {
        /*
            'keydown': evento quando un tasto viene premuto
        */
        
        if (e.key === 'Escape' && editModal.style.display === 'flex') {
            /*
                e.key: quale tasto è stato premuto
                
                'Escape': tasto ESC
                editModal.style.display === 'flex': modal è aperto
                
                Se entrambe true: chiudi il modal.
            */
            closeEditModal();
        }
    });

    // ============================================
    // 18.3 CHIUDI MODAL CLICCANDO FUORI
    // ============================================
    editModal.addEventListener('click', function(e) {
        /*
            Clic sul modal (l'overlay scuro)
        */
        
        if (e.target === editModal) {
            /*
                e.target: elemento su cui è avvenuto il click
                
                Se l'utente ha cliccato esattamente sul modal (non sul contenuto),
                allora chiudi.
                
                Questo permette di chiudere cliccando sullo sfondo scuro.
            */
            closeEditModal();
        }
    });

    // ============================================
    // 19. EVENT LISTENER PRINCIPALI
    // ============================================
    addTaskBtn.addEventListener('click', function() {
        /*
            Bottone "Aggiungi"
        */
        addTask(newTaskInput.value);
        // Aggiunge la task con il testo dall'input
    });

    newTaskInput.addEventListener('keypress', function(e) {
        /*
            'keypress': evento quando un tasto viene premuto (con carattere)
            
            Diverso da 'keydown': keypress solo per tasti che producono caratteri.
            ESC, Ctrl, Shift non attivano keypress.
        */
        
        if (e.key === 'Enter') {
            /*
                e.key: tasto premuto
                'Enter': tasto Invio/Return
            */
            addTask(this.value);
            // this = newTaskInput (l'elemento che ha scatenato l'evento)
        }
    });

    // ============================================
    // 20. DRAG & DROP (OPZIONALE - FUNZIONALITÀ AVANZATA)
    // ============================================
    function enableDragAndDrop() {
        /*
            FUNZIONE: enableDragAndDrop()
            
            Scopo: Permettere di riordinare le task trascinandole.
            Usa HTML5 Drag and Drop API.
        */
        
        let draggedItem = null;
        // Variabile per memorizzare quale elemento è stato trascinato
        
        // ============================================
        // 20.1 INIZIO TRASCINAMENTO
        // ============================================
        tasksList.addEventListener('dragstart', function(e) {
            /*
                'dragstart': quando inizia il trascinamento
            */
            
            if (e.target.classList.contains('task-item')) {
                /*
                    Controlla se l'elemento trascinato è una task
                */
                draggedItem = e.target;
                // Memorizza l'elemento trascinato
                
                setTimeout(() => {
                    /*
                        setTimeout con 0ms: esegue dopo che l'evento è stato processato.
                        
                        Necessario perché alcuni browser richiedono un ritardo
                        per applicare lo stile durante il drag.
                    */
                    draggedItem.style.opacity = '0.4';
                    // Rende l'elemento semi-trasparente durante il drag
                }, 0);
            }
        });
        
        // ============================================
        // 20.2 FINE TRASCINAMENTO
        // ============================================
        tasksList.addEventListener('dragend', function() {
            /*
                'dragend': quando finisce il trascinamento (rilascia il mouse)
            */
            
            if (draggedItem) {
                draggedItem.style.opacity = '1';
                // Ripristina l'opacità
                
                draggedItem = null;
                // Resetta la variabile
                
                // ============================================
                // SALVA NUOVO ORDINE
                // ============================================
                const newOrder = [];
                // Array per il nuovo ordine
                
                const taskItems = tasksList.querySelectorAll('.task-item');
                // Tutte le task nella lista (nell'ordine attuale del DOM)
                
                taskItems.forEach(item => {
                    const taskId = item.dataset.id;
                    // Legge l'ID dalla task nel DOM
                    
                    const task = tasks.find(t => t.id === taskId);
                    // Trova l'oggetto task corrispondente nell'array
                    
                    if (task) newOrder.push(task);
                    // Aggiunge all'array nuovo ordine
                });
                
                tasks = newOrder;
                // Sostituisce l'array tasks con il nuovo ordine
                
                saveTasks();
                // Salva
            }
        });
        
        // ============================================
        // 20.3 DURANTE IL TRASCINAMENTO
        // ============================================
        tasksList.addEventListener('dragover', function(e) {
            /*
                'dragover': quando un elemento trascinato passa sopra questo elemento
                Si scatena CONTINUAMENTE durante il trascinamento.
            */
            
            e.preventDefault();
            /*
                preventDefault(): necessario per permettere il drop.
                Per default, gli elementi non sono "droppabili".
            */
            
            const afterElement = getDragAfterElement(this, e.clientY);
            /*
                this = tasksList
                e.clientY: coordinata Y del mouse (verticale)
                
                getDragAfterElement(): funzione che calcola dove inserire l'elemento.
            */
            
            if (draggedItem && afterElement) {
                /*
                    Se c'è un elemento trascinato E abbiamo un punto di inserimento...
                */
                tasksList.insertBefore(draggedItem, afterElement);
                /*
                    insertBefore(): inserisce un elemento PRIMA di un altro.
                    
                    draggedItem: elemento trascinato
                    afterElement: elemento dopo il quale inserire
                    
                    In pratica: sposta l'elemento nella nuova posizione.
                */
            }
        });
    }
    
    function getDragAfterElement(container, y) {
        /*
            FUNZIONE: getDragAfterElement(container, y)
            
            Parametri:
            - container (HTMLElement): contenitore delle task
            - y (number): coordinata Y del mouse
            
            Scopo: Calcolare dopo quale elemento inserire l'elemento trascinato.
            
            Algoritmo:
            1. Prende tutti gli elementi tranne quello trascinato
            2. Per ogni elemento, calcola la distanza verticale dal mouse
            3. Trova l'elemento più vicino (sopra o sotto)
            4. Restituisce l'elemento dopo il quale inserire
        */
        
        const draggableElements = [...container.querySelectorAll('.task-item:not(.dragging)')];
        /*
            querySelectorAll(): tutti gli elementi task-item che non hanno classe .dragging
            
            [...array]: spread operator, converte NodeList in Array.
            Necessario per usare i metodi degli array come reduce().
        */
        
        return draggableElements.reduce((closest, child) => {
            /*
                reduce(): riduce l'array a un singolo valore.
                
                closest: valore accumulato (inizialmente { offset: -Infinity })
                child: elemento corrente dell'array
                
                Per ogni elemento, calcola dove inserire l'elemento trascinato.
            */
            
            const box = child.getBoundingClientRect();
            /*
                getBoundingClientRect(): restituisce dimensioni e posizione dell'elemento.
                
                box = {
                    top: 100,    // distanza dal top della viewport
                    bottom: 150, // distanza dal bottom della viewport
                    height: 50,  // altezza
                    ...
                }
            */
            
            const offset = y - box.top - box.height / 2;
            /*
                Calcola la distanza verticale tra il mouse e il CENTRO dell'elemento.
                
                y: posizione Y del mouse
                box.top: posizione top dell'elemento
                box.height / 2: metà altezza (centro)
                
                Se offset < 0: mouse è SOPRA il centro
                Se offset > 0: mouse è SOTTO il centro
                
                Valore assoluto più piccolo = elemento più vicino al mouse.
            */
            
            if (offset < 0 && offset > closest.offset) {
                /*
                    Se il mouse è SOPRA il centro (offset < 0)
                    E questo offset è maggiore (meno negativo) del più vicino attuale...
                    
                    Significa: questo elemento è più vicino al mouse di quello precedente.
                */
                return { offset: offset, element: child };
                // Memorizza questo elemento come nuovo "più vicino"
            } else {
                return closest;
                // Mantiene il precedente
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
        /*
            Valore iniziale: { offset: -Infinity }
            
            .element: alla fine, restituisce solo l'elemento (non l'oggetto completo).
        */
    }

    // ============================================
    // 20.4 ABILITA DRAG & DROP SE SUPPORTATO
    // ============================================
    if ('draggable' in document.createElement('div')) {
        /*
            Controlla se il browser supporta l'API Drag and Drop.
            
            'draggable' in document.createElement('div'):
            Crea un div temporaneo e controlla se ha la proprietà 'draggable'.
            
            Se true: browser supporta, abilita la funzionalità.
            Se false: browser non supporta, salta la funzionalità.
        */
        enableDragAndDrop();
    }

    // ============================================
    // 21. SALVATAGGIO AUTOMATICO ALLA CHIUSURA
    // ============================================
    window.addEventListener('beforeunload', function() {
        /*
            'beforeunload': evento che si scatena prima che la pagina venga chiusa/ricaricata.
            
            Utile per: salvare i dati prima che l'utente esca.
        */
        saveTasks();
        // Salva le task una volta finale
    });

    // ============================================
    // 22. INIZIALIZZAZIONE DELL'APPLICAZIONE
    // ============================================
    // Carica task all'avvio
    loadTasks();
    
    // Focus automatico sull'input (per comodità utente)
    setTimeout(() => {
        newTaskInput.focus();
    }, 500);
    // Dopo 500ms, mette il focus sull'input
    
    // ============================================
    // 23. LOG PER DEBUGGING
    // ============================================
    console.log('Todo List inizializzata!');
    console.log('Task caricate:', tasks.length);
    /*
        console.log(): stampa nella console del browser (F12 → Console).
        
        Utile per debugging durante lo sviluppo.
        Nell'applicazione finale, si rimuoverebbe o si sostituirebbe con logging più avanzato.
    */
});
// FINE del DOMContentLoaded