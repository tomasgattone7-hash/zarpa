document.addEventListener('DOMContentLoaded', () => {

    // Mobile Menu Toggle
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // Close menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });

    // Navbar Scroll Effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.padding = '0.5rem 0';
            navbar.style.boxShadow = '0 5px 20px rgba(0,0,0,0.1)';
        } else {
            navbar.style.padding = '1rem 0';
            navbar.style.boxShadow = '0 2px 20px rgba(0,0,0,0.05)';
        }
    });

    // Scroll Reveal Animation
    const revealElements = document.querySelectorAll('.reveal, .reveal-up, .reveal-left, .reveal-right');

    const revealOnScroll = () => {
        const windowHeight = window.innerHeight;
        const elementVisible = 150;

        revealElements.forEach(element => {
            const elementTop = element.getBoundingClientRect().top;
            if (elementTop < windowHeight - elementVisible) {
                element.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', revealOnScroll);
    // Trigger once on load
    revealOnScroll();

    const assistantNames = ['Brunella', 'Daiana'];
    const assistantName = assistantNames[Math.floor(Math.random() * assistantNames.length)];

    const chatbotWidget = document.createElement('div');
    chatbotWidget.className = 'chatbot-widget open';
    chatbotWidget.innerHTML = `
        <button class="chatbot-toggle" id="chatbot-toggle" aria-expanded="true">
            <span class="chatbot-avatar">${assistantName.charAt(0)}</span>
            <span class="chatbot-title">${assistantName}</span>
            <span class="chatbot-subtitle">Asistente virtual</span>
        </button>
        <div class="chatbot-panel">
            <div class="chatbot-messages" id="chatbot-messages"></div>
            <form class="chatbot-form" id="chatbot-form">
                <input id="chatbot-input" type="text" placeholder="Escribí tu respuesta..." autocomplete="off" required />
                <button type="submit">Enviar</button>
            </form>
        </div>
    `;
    document.body.appendChild(chatbotWidget);

    const toggleButton = document.getElementById('chatbot-toggle');
    const messagesContainer = document.getElementById('chatbot-messages');
    const chatbotForm = document.getElementById('chatbot-form');
    const chatbotInput = document.getElementById('chatbot-input');

    toggleButton.addEventListener('click', () => {
        const isOpen = chatbotWidget.classList.toggle('open');
        toggleButton.setAttribute('aria-expanded', isOpen);
    });

    const questions = [
        { key: 'name', text: `¡Hola! Soy ${assistantName}. ¿Cuál es tu nombre?` },
        { key: 'phone', text: '¿Cuál es tu número de teléfono para llamarte en privado?' },
        { key: 'furniture', text: '¿Qué tipo de mueble estás buscando?' }
    ];
    const answers = {};
    let questionIndex = 0;

    const addMessage = (text, type) => {
        const message = document.createElement('div');
        message.className = `chatbot-message ${type}`;
        message.textContent = text;
        messagesContainer.appendChild(message);
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    };

    const askNextQuestion = () => {
        const question = questions[questionIndex];
        if (question) {
            addMessage(question.text, 'bot');
        }
    };

    askNextQuestion();

    chatbotForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const value = chatbotInput.value.trim();
        if (!value) return;

        addMessage(value, 'user');
        answers[questions[questionIndex].key] = value;
        chatbotInput.value = '';
        questionIndex += 1;

        if (questionIndex < questions.length) {
            setTimeout(askNextQuestion, 400);
            return;
        }

        const emailBody = [
            `Nombre: ${answers.name}`,
            `Teléfono: ${answers.phone}`,
            `Mueble: ${answers.furniture}`,
            `Página: ${window.location.href}`
        ].join('\\n');

        const mailto = `mailto:Tomasgattone7@gmail.com?subject=Nuevo contacto desde la web&body=${encodeURIComponent(emailBody)}`;
        addMessage('¡Gracias! Vamos a contactarte en privado muy pronto.', 'bot');
        window.open(mailto, '_blank');
    });
});
