// Toggle tema chiaro/scuro
document.addEventListener('DOMContentLoaded', function() {
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = themeToggle.querySelector('i');
    const themeText = themeToggle.querySelector('span');
    const body = document.body;
    
    // Controlla se c'è una preferenza salvata
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
        body.classList.add('dark-theme');
        updateThemeButton('light');
    }
    
    // Toggle tema al click
    themeToggle.addEventListener('click', function() {
        body.classList.toggle('dark-theme');
        
        if (body.classList.contains('dark-theme')) {
            localStorage.setItem('theme', 'dark');
            updateThemeButton('light');
        } else {
            localStorage.setItem('theme', 'light');
            updateThemeButton('dark');
        }
    });
    
    // Funzione per aggiornare il bottone
    function updateThemeButton(theme) {
        if (theme === 'light') {
            themeIcon.className = 'fas fa-sun';
            themeText.textContent = 'Tema Chiaro';
        } else {
            themeIcon.className = 'fas fa-moon';
            themeText.textContent = 'Tema Scuro';
        }
    }
    
    // Gestione form di contatto
    const contactForm = document.getElementById('message-form');
    
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Raccolta dati dal form
            const formData = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                message: document.getElementById('message').value,
                timestamp: new Date().toISOString()
            };
            
            // Simulazione invio (in un progetto reale, qui faremmo fetch ad un API)
            console.log('Messaggio inviato:', formData);
            
            // Feedback visivo all'utente
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            
            submitBtn.textContent = 'Invio in corso...';
            submitBtn.disabled = true;
            
            setTimeout(() => {
                alert('Grazie per il tuo messaggio! Ti risponderò al più presto.');
                contactForm.reset();
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            }, 1500);
            
            // Qui potresti salvare i dati in localStorage per demo
            saveMessageToLocal(formData);
        });
    }
    
    // Salva messaggio in localStorage (solo per demo)
    function saveMessageToLocal(message) {
        let messages = JSON.parse(localStorage.getItem('contactMessages')) || [];
        messages.push(message);
        localStorage.setItem('contactMessages', JSON.stringify(messages));
    }
    
    // Animazione barre delle competenze quando visibili
    const observerOptions = {
        threshold: 0.5
    };
    
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const skillBars = entry.target.querySelectorAll('.skill-level');
                skillBars.forEach(bar => {
                    // La larghezza è già impostata inline nell'HTML
                    bar.style.opacity = '1';
                });
            }
        });
    }, observerOptions);
    
    const skillsSection = document.getElementById('skills');
    if (skillsSection) {
        observer.observe(skillsSection);
    }
    
    // Smooth scrolling per i link interni
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // Skip per "#" vuoto
            if (href === '#') return;
            
            e.preventDefault();
            
            const targetElement = document.querySelector(href);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // Aggiungi classe attiva al link di navigazione corrente
    function setActiveNavLink() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-links a');
        
        window.addEventListener('scroll', () => {
            let current = '';
            
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.clientHeight;
                
                if (scrollY >= sectionTop - 100) {
                    current = section.getAttribute('id');
                }
            });
            
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${current}`) {
                    link.classList.add('active');
                    link.style.backgroundColor = 'var(--primary-color)';
                    link.style.color = 'white';
                }
            });
        });
    }
    
    setActiveNavLink();
    
    // Contatore animato per le statistiche (opzionale)
    function animateStats() {
        const stats = document.querySelectorAll('.stat h3');
        
        stats.forEach(stat => {
            const target = parseInt(stat.textContent);
            const increment = target / 100;
            let current = 0;
            
            const timer = setInterval(() => {
                current += increment;
                stat.textContent = Math.floor(current) + '+';
                
                if (current >= target) {
                    stat.textContent = target + '+';
                    clearInterval(timer);
                }
            }, 20);
        });
    }
    
    // Avvia animazione statistiche quando visibili
    const aboutSection = document.getElementById('about');
    if (aboutSection) {
        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateStats();
                    statsObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });
        
        statsObserver.observe(aboutSection);
    }
});