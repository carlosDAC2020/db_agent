document.addEventListener('DOMContentLoaded', () => {
    // --- ELEMENTOS DEL DOM ---
    const chatMessages = document.getElementById('chat-messages');
    const messageInput = document.getElementById('message-input');
    const sendButton = document.getElementById('send-button');
    const initialView = document.getElementById('initial-view');

    // --- FUNCIÓN PARA AÑADIR MENSAJES A LA UI ---
    const addMessage = (content, sender) => {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', `${sender}-message`);

        const avatarIcon = sender === 'user' ? '#icon-user' : '#icon-agent';
        
        // Parsea el contenido del agente como Markdown para soportar formato
        const messageContentHTML = sender === 'agent' 
            ? marked.parse(content) 
            : `<p>${content.replace(/\n/g, '<br>')}</p>`; // Reemplaza saltos de línea por <br>

        messageDiv.innerHTML = `
            <div class="avatar">
                <svg width="24" height="24"><use href="${avatarIcon}"></use></svg>
            </div>
            <div class="message-content">${messageContentHTML}</div>
        `;
        
        chatMessages.appendChild(messageDiv);
        addCopyButtonsToCodeBlocks(); // Añade botones de copiar si hay bloques de código
        scrollToBottom();
    };

    // --- INDICADOR DE CARGA ---
    let loadingIndicator;
    const showLoadingIndicator = () => {
        loadingIndicator = document.createElement('div');
        loadingIndicator.classList.add('message', 'agent-message');
        loadingIndicator.innerHTML = `
             <div class="avatar">
                <svg width="24" height="24"><use href="#icon-agent"></use></svg>
            </div>
            <div class="loading-indicator">
                <div class="spinner"></div>
                <span>Pensando...</span>
            </div>
        `;
        chatMessages.appendChild(loadingIndicator);
        scrollToBottom();
    };

    const hideLoadingIndicator = () => {
        if (loadingIndicator) {
            loadingIndicator.remove();
        }
    };
    
    // --- LÓGICA DE ENVÍO DE MENSAJES (CORREGIDA) ---
    const sendMessage = async (messageText) => {
        // 1. Validar que el mensaje no esté vacío
        if (!messageText || messageText.trim() === '') return;

        // 2. Ocultar la vista inicial si todavía está visible
        if (initialView && initialView.style.display !== 'none') {
            initialView.style.display = 'none';
        }

        // 3. Añadir el mensaje del usuario a la interfaz
        addMessage(messageText, 'user');
        
        // 4. Limpiar el input y deshabilitar el botón de envío
        messageInput.value = '';
        messageInput.style.height = 'auto'; // Resetear altura del textarea
        sendButton.disabled = true;

        // 5. Mostrar el indicador de "Pensando..."
        showLoadingIndicator();

        try {
            // 6. Realizar la petición a la API de FastAPI
            const response = await fetch('http://127.0.0.1:8001/agent/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ text: messageText }),
            });

            hideLoadingIndicator(); // Ocultar el indicador al recibir respuesta

            if (!response.ok) {
                throw new Error(`Error del servidor: ${response.statusText}`);
            }

            const data = await response.json();
            addMessage(data.response, 'agent'); // Añadir la respuesta del agente

        } catch (error) {
            hideLoadingIndicator();
            addMessage(`Lo siento, ha ocurrido un error. ${error.message}`, 'agent');
        } finally {
             // 7. Reactivar el botón de envío
             sendButton.disabled = false;
        }
    };
    
    // --- UTILIDADES Y EVENT LISTENERS ---
    
    // Mantiene el scroll al final del todo
    const scrollToBottom = () => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    };

    // Auto-redimensionamiento del textarea
    messageInput.addEventListener('input', () => {
        messageInput.style.height = 'auto';
        messageInput.style.height = `${messageInput.scrollHeight}px`;
    });

    // Enviar con Enter (y nueva línea con Shift+Enter)
    messageInput.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault(); // Evita que se añada una nueva línea
            sendMessage(messageInput.value); // Llama a la función con el texto del input
        }
    });

    // Enviar con el botón de clic
    sendButton.addEventListener('click', () => sendMessage(messageInput.value));

    // LÓGICA FALTANTE: Hacer que los prompts de ejemplo sean interactivos
    if (initialView) {
        initialView.addEventListener('click', (event) => {
            // Comprueba si el elemento clickado es un 'prompt-box'
            if (event.target && event.target.classList.contains('prompt-box')) {
                const promptText = event.target.textContent; // Obtiene el texto del recuadro
                sendMessage(promptText); // Envía el texto directamente
            }
        });
    }

    // Añade botones "Copiar" a los bloques de código que devuelva el agente
    const addCopyButtonsToCodeBlocks = () => {
        const codeBlocks = document.querySelectorAll('.message-content pre');
        codeBlocks.forEach(block => {
            if (block.querySelector('.copy-code-button')) return; // Evita añadir botones duplicados

            const copyButton = document.createElement('button');
            copyButton.className = 'copy-code-button';
            copyButton.textContent = 'Copiar';
            block.appendChild(copyButton);

            copyButton.addEventListener('click', () => {
                const code = block.querySelector('code').innerText;
                navigator.clipboard.writeText(code).then(() => {
                    copyButton.textContent = '¡Copiado!';
                    setTimeout(() => { copyButton.textContent = 'Copiar'; }, 2000);
                });
            });
        });
    };
});