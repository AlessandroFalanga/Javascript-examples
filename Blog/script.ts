// =============================================
// CLASSE PRINCIPALE DEL BLOG
// =============================================

// Definiamo una classe Blog che conterrà tutta la logica dell'applicazione
// Le classi in JavaScript ci permettono di organizzare il codice in modo strutturato
class Blog {
    
    // Il costruttore viene chiamato automaticamente quando creiamo un nuovo oggetto Blog
    // Qui inizializziamo le proprietà e impostiamo gli event listener
    constructor() {
        // Inizializziamo l'array dei post come vuoto
        // Questo array conterrà tutti i post del blog
        this.posts = [];
        
        // Chiamiamo il metodo che carica i post dal localStorage
        // In questo modo all'avvio recuperiamo i post salvati in precedenza
        this.loadPosts();
        
        // Chiamiamo il metodo che configura tutti gli event listener
        // (click, submit, ecc.) per i vari elementi della pagina
        this.setupEventListeners();
    }

    // =============================================
    // METODI PER LA GESTIONE DEI DATI (LOCALSTORAGE)
    // =============================================

    // Metodo per caricare i post dal localStorage del browser
    // localStorage è come un piccolo database che rimane salvato nel browser
    loadPosts() {
        // Cerchiamo nel localStorage se esiste un elemento chiamato 'blogPosts'
        // getItem() recupera i dati salvati in precedenza
        const savedPosts = localStorage.getItem('blogPosts');
        
        // Se ci sono post salvati in precedenza...
        if (savedPosts) {
            try {
                // JSON.parse() trasforma il testo JSON in un array JavaScript
                // I dati in localStorage sono salvati come stringhe, quindi dobbiamo riconvertirli
                this.posts = JSON.parse(savedPosts);
            } catch (e) {
                // Se c'è un errore nel parsing (dati corrotti), mostriamo l'errore
                // e inizializziamo un array vuoto
                console.error('Errore nel caricamento dei post:', e);
                this.posts = [];
            }
        } else {
            // Se NON ci sono post salvati (prima visita), creiamo un post di esempio
            // Questo è utile per mostrare all'utente come funziona il blog
            this.posts = [
                {
                    // generateId() crea un ID univoco per il post
                    id: this.generateId(),
                    title: 'Benvenuto nel Blog!',
                    content: 'Questo è un post di esempio. Puoi modificarlo, cancellarlo o crearne di nuovi. Tutti i dati vengono salvati localmente nel tuo browser usando localStorage.',
                    author: 'Admin',
                    // toLocaleDateString() formatta la data nel formato locale
                    date: new Date().toLocaleDateString()
                }
            ];
            // Salviamo subito il post di esempio nel localStorage
            this.savePosts();
        }
        
        // Chiamiamo renderPosts() per mostrare i post nella pagina
        // Questo metodo trasforma l'array posts in HTML visibile
        this.renderPosts();
    }

    // Metodo per salvare i post nel localStorage
    savePosts() {
        // JSON.stringify() trasforma l'array JavaScript in una stringa JSON
        // localStorage può salvare solo stringhe, non oggetti complessi
        localStorage.setItem('blogPosts', JSON.stringify(this.posts));
        
        // Dopo aver salvato, aggiorniamo la visualizzazione
        // In questo modo la pagina mostra sempre i dati più recenti
        this.renderPosts();
    }

    // =============================================
    // METODI DI UTILITÀ
    // =============================================

    // Metodo per generare un ID univoco per ogni post
    // L'ID serve per identificare in modo univoco ogni post (per modifiche/eliminazioni)
    generateId() {
        // Combiniamo timestamp attuale (in base36) con una stringa casuale
        // In questo modo siamo sicuri che ogni ID sia diverso
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // =============================================
    // CONFIGURAZIONE EVENTI
    // =============================================

    // Metodo per impostare tutti gli event listener (cosa succede quando l'utente interagisce)
    setupEventListeners() {
        // ===== EVENTO FORM NUOVO POST =====
        // Cerchiamo il form per i nuovi post nella pagina
        const postForm = document.getElementById('postForm');
        if (postForm) {
            // Aggiungiamo un listener per l'evento 'submit' (invio del form)
            // Quando l'utente preme il pulsante "Pubblica Post"...
            postForm.addEventListener('submit', (e) => {
                // e.preventDefault() impedisce il comportamento normale del form
                // (che ricaricherebbe la pagina). Vogliamo gestire tutto con JavaScript
                e.preventDefault();
                // Chiamiamo il metodo che aggiunge il nuovo post
                this.addPost();
            });
        }

        // ===== EVENTO FORM MODIFICA =====
        // Cerchiamo il form di modifica (quello dentro il modal)
        const editForm = document.getElementById('editForm');
        if (editForm) {
            editForm.addEventListener('submit', (e) => {
                e.preventDefault();
                // Chiamiamo il metodo che aggiorna il post esistente
                this.updatePost();
            });
        }

        // ===== EVENTO CHIUSURA MODAL (X) =====
        // Cerchiamo il pulsante X per chiudere il modal
        const closeBtn = document.querySelector('.close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.closeModal();
            });
        }

        // ===== EVENTO CHIUSURA MODAL (CLICK FUORI) =====
        // Quando l'utente clicca fuori dal modal, questo si chiude
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('editModal');
            // Se l'elemento cliccato è lo sfondo scuro (non il contenuto del modal)...
            if (e.target === modal) {
                this.closeModal();
            }
        });
    }

    // =============================================
    // OPERAZIONI CRUD (Create, Read, Update, Delete)
    // =============================================

    // CREATE - Aggiunge un nuovo post
    addPost() {
        // Recuperiamo i valori dai campi del form
        const titleInput = document.getElementById('postTitle');
        const contentInput = document.getElementById('postContent');
        const authorInput = document.getElementById('postAuthor');

        // VALIDAZIONE: controlliamo che tutti i campi siano compilati
        if (!titleInput.value || !contentInput.value || !authorInput.value) {
            this.showNotification('Compila tutti i campi!', 'error');
            return; // Se non sono compilati, usciamo dalla funzione
        }

        // Creiamo un nuovo oggetto post con i dati inseriti
        const newPost = {
            id: this.generateId(), // ID univoco
            title: titleInput.value,
            content: contentInput.value,
            author: authorInput.value,
            date: new Date().toLocaleDateString() // Data odierna formattata
        };

        // Aggiungiamo il nuovo post all'INIZIO dell'array con unshift()
        // In questo modo i post più recenti compaiono per primi
        this.posts.unshift(newPost);
        
        // Salviamo l'array aggiornato nel localStorage
        // savePosts() chiamerà automaticamente renderPosts()
        this.savePosts();
        
        // Resettiamo i campi del form (li svuotiamo)
        titleInput.value = '';
        contentInput.value = '';
        authorInput.value = '';

        // Mostriamo un messaggio di conferma
        this.showNotification('Post creato con successo!', 'success');
    }

    // READ - Visualizza tutti i post nella pagina
    renderPosts() {
        // Cerchiamo il contenitore dove vanno inseriti i post
        const container = document.getElementById('postsContainer');
        
        // Se il contenitore non esiste, usciamo
        if (!container) return;

        // Se non ci sono post, mostriamo un messaggio "vuoto"
        if (this.posts.length === 0) {
            container.innerHTML = '<div class="empty-state">📭 Nessun post ancora. Crea il tuo primo post!</div>';
            return;
        }

        // Trasformiamo l'array di post in una stringa di HTML
        // map() crea un nuovo array applicando una funzione a ogni elemento
        // join('') unisce tutti gli elementi dell'array in un'unica stringa
        container.innerHTML = this.posts.map(post => `
            <div class="post-card" data-id="${post.id}">
                <h3>${this.escapeHtml(post.title)}</h3>
                <div class="post-content">${this.escapeHtml(post.content)}</div>
                <div class="post-meta">
                    <span class="post-author">✍️ ${this.escapeHtml(post.author)}</span>
                    <span class="post-date">📅 ${post.date}</span>
                </div>
                <div class="post-actions">
                    <!-- I pulsanti chiamano i metodi del blog con l'ID del post -->
                    <button onclick="blog.editPost('${post.id}')" class="btn btn-secondary">Modifica</button>
                    <button onclick="blog.deletePost('${post.id}')" class="btn btn-danger">Elimina</button>
                </div>
            </div>
        `).join('');
    }

    // UPDATE - Prepara la modifica (apre il modal con i dati)
    editPost(id) {
        // Cerchiamo il post con l'ID specificato nell'array
        // find() restituisce il primo elemento che soddisfa la condizione
        const post = this.posts.find(p => p.id === id);
        if (!post) return; // Se non troviamo il post, usciamo

        // Riempiamo i campi del modal con i dati del post da modificare
        document.getElementById('editPostId').value = post.id;
        document.getElementById('editTitle').value = post.title;
        document.getElementById('editContent').value = post.content;
        document.getElementById('editAuthor').value = post.author;

        // Apriamo il modal
        this.openModal();
    }

    // UPDATE - Salva le modifiche
    updatePost() {
        // Recuperiamo l'ID del post che stiamo modificando
        const id = document.getElementById('editPostId').value;
        
        // Cerchiamo la posizione del post nell'array
        // findIndex() restituisce l'indice dell'elemento nell'array
        const postIndex = this.posts.findIndex(p => p.id === id);
        
        // Se non troviamo il post, usciamo
        if (postIndex === -1) return;

        // Aggiorniamo i dati del post mantenendo l'ID e la data originali
        // Usiamo lo spread operator (...) per copiare le proprietà esistenti
        this.posts[postIndex] = {
            ...this.posts[postIndex],
            title: document.getElementById('editTitle').value,
            content: document.getElementById('editContent').value,
            author: document.getElementById('editAuthor').value
        };

        // Salviamo i dati aggiornati
        this.savePosts();
        
        // Chiudiamo il modal
        this.closeModal();
        
        // Mostriamo notifica di successo
        this.showNotification('Post aggiornato con successo!', 'success');
    }

    // DELETE - Elimina un post
    deletePost(id) {
        // Chiediamo conferma all'utente prima di eliminare
        // confirm() mostra una finestra di dialogo con OK/Annulla
        if (confirm('Sei sicuro di voler eliminare questo post?')) {
            // filter() crea un nuovo array con tutti i post TRANNE quello con l'ID specificato
            this.posts = this.posts.filter(post => post.id !== id);
            
            // Salviamo l'array aggiornato (senza il post eliminato)
            this.savePosts();
            
            // Mostriamo notifica di successo
            this.showNotification('Post eliminato con successo!', 'success');
        }
    }

    // =============================================
    // GESTIONE MODAL
    // =============================================

    // Apre il modal di modifica
    openModal() {
        const modal = document.getElementById('editModal');
        if (modal) {
            // Impostiamo display: block per mostrare il modal
            modal.style.display = 'block';
        }
    }

    // Chiude il modal di modifica
    closeModal() {
        const modal = document.getElementById('editModal');
        if (modal) {
            // Impostiamo display: none per nascondere il modal
            modal.style.display = 'none';
        }
    }

    // =============================================
    // UTILITY E SICUREZZA
    // =============================================

    // Protezione da attacchi XSS (Cross-Site Scripting)
    // Converte caratteri speciali HTML in entità HTML sicure
    escapeHtml(text) {
        // Creiamo un elemento div temporaneo
        const div = document.createElement('div');
        // textContent interpreta il testo come testo semplice, non come HTML
        // In questo modo se qualcuno scrive <script>alert('hack')</script>,
        // viene mostrato come testo, non eseguito come codice
        div.textContent = text;
        // innerHTML restituisce il testo con i caratteri speciali convertiti
        return div.innerHTML;
    }

    // Mostra notifiche temporanee all'utente
    showNotification(message, type) {
        // Rimuoviamo notifiche esistenti per evitare accumuli
        const existingNotifications = document.querySelectorAll('.notification');
        existingNotifications.forEach(notif => notif.remove());

        // Creiamo l'elemento div per la notifica
        const notification = document.createElement('div');
        notification.className = 'notification';
        notification.textContent = message;
        
        // Applichiamo gli stili CSS direttamente con JavaScript
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            background-color: ${type === 'success' ? '#27ae60' : '#e74c3c'};
            color: white;
            border-radius: 5px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
            z-index: 2000;
            animation: slideInRight 0.3s ease-out;
        `;

        // Aggiungiamo la notifica alla pagina
        document.body.appendChild(notification);

        // Impostiamo un timer per rimuovere la notifica dopo 3 secondi
        setTimeout(() => {
            // Prima animiamo la scomparsa
            notification.style.animation = 'fadeOut 0.3s ease-out';
            
            // Poi rimuoviamo l'elemento dal DOM
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// =============================================
// INIZIALIZZAZIONE DELL'APPLICAZIONE
// =============================================

// Variabile globale per accedere al blog da qualsiasi punto
// (necessaria per gli onclick nei pulsanti)
let blog;

// Aspettiamo che il DOM sia completamente caricato prima di inizializzare
// DOMContentLoaded si attiva quando l'HTML è stato completamente caricato e parsato
document.addEventListener('DOMContentLoaded', () => {
    // Creiamo una nuova istanza del Blog
    // Questo avvia automaticamente il costruttore
    blog = new Blog();
});

// =============================================
// AGGIUNTA STILI PER ANIMAZIONI
// =============================================

// Creiamo un elemento <style> e lo aggiungiamo alla pagina
// per le animazioni delle notifiche
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes fadeOut {
        to {
            opacity: 0;
            transform: translateY(-20px);
        }
    }
`;

// Aggiungiamo lo stile all'head della pagina
document.head.appendChild(style);