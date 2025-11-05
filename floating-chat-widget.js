// Floating AI Chat Widget - CDN Version
(function() {
    // Wait for DOM to be ready
    function init() {
        // Find the script tag that loaded this file
        const script = document.currentScript;
        const dataApi = process.env.SIM_API_KEY;
        const simUrl = process.env.SIM_WEBHOOK_URL
        
        // Get configuration from data attributes
        const config = {
            projectId: script.getAttribute('data-id') || generateId(),
            simApiKey: script.getAttribute(dataApi) || '',
            simWebhookUrl: script.getAttribute(simUrl) || '',
            botName: script.getAttribute('data-bot-name') || 'AI Assistant',
            botAvatar: script.getAttribute('data-bot-avatar') || '🤖',
            userAvatar: script.getAttribute('data-user-avatar') || '👤',
            primaryColor: script.getAttribute('data-primary-color') || '#3B82F6',
            position: script.getAttribute('data-position') || 'bottom-right',
            welcomeMessage: script.getAttribute('data-welcome-message') || 'Hello! How can I help you today?'
        };

        // Generate unique ID if not provided
        function generateId() {
            return 'widget-' + Math.random().toString(36).substr(2, 9);
        }

        // Validate required config
        if (!config.simApiKey || !config.simWebhookUrl) {
            console.error('❌ Chat Widget: Missing required data-api-key or data-webhook-url attributes');
            return;
        }

        // Create styles
        const styles = `
            .floating-chat-widget-${config.projectId} {
                position: fixed;
                ${config.position === 'bottom-right' ? 'right: 20px;' : 'left: 20px;'}
                bottom: 20px;
                z-index: 10000;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            }

            .chat-button-${config.projectId} {
                width: 60px;
                height: 60px;
                border-radius: 50%;
                background: ${config.primaryColor};
                color: white;
                border: none;
                cursor: pointer;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 24px;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                transition: all 0.3s ease;
            }

            .chat-button-${config.projectId}:hover {
                transform: scale(1.1);
                box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
            }

            .chat-container-${config.projectId} {
                position: absolute;
                ${config.position === 'bottom-right' ? 'right: 0;' : 'left: 0;'}
                bottom: 70px;
                width: 350px;
                height: 500px;
                background: white;
                border-radius: 12px;
                box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
                display: none;
                flex-direction: column;
                overflow: hidden;
                border: 1px solid #e5e7eb;
            }

            .chat-container-${config.projectId}.open {
                display: flex;
            }

            .chat-header-${config.projectId} {
                background: ${config.primaryColor};
                color: white;
                padding: 16px;
                display: flex;
                align-items: center;
                justify-content: space-between;
            }

            .chat-header-${config.projectId} h3 {
                margin: 0;
                font-size: 16px;
                font-weight: 600;
            }

            .close-button-${config.projectId} {
                background: none;
                border: none;
                color: white;
                font-size: 20px;
                cursor: pointer;
                padding: 0;
                width: 24px;
                height: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
            }

            .messages-container-${config.projectId} {
                flex: 1;
                padding: 16px;
                overflow-y: auto;
                background: #f9fafb;
            }

            .message-${config.projectId} {
                margin-bottom: 12px;
                display: flex;
                align-items: flex-start;
                gap: 8px;
            }

            .message-${config.projectId}.user {
                flex-direction: row-reverse;
            }

            .avatar-${config.projectId} {
                width: 32px;
                height: 32px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 14px;
                flex-shrink: 0;
            }

            .message-${config.projectId}.bot .avatar-${config.projectId} {
                background: #e5e7eb;
                color: #374151;
            }

            .message-${config.projectId}.user .avatar-${config.projectId} {
                background: ${config.primaryColor};
                color: white;
            }

            .message-content-${config.projectId} {
                max-width: 70%;
                padding: 8px 12px;
                border-radius: 12px;
                font-size: 14px;
                line-height: 1.4;
            }

            .message-${config.projectId}.bot .message-content-${config.projectId} {
                background: white;
                color: #374151;
                border: 1px solid #e5e7eb;
                border-top-left-radius: 4px;
            }

            .message-${config.projectId}.user .message-content-${config.projectId} {
                background: ${config.primaryColor};
                color: white;
                border-top-right-radius: 4px;
            }

            .typing-indicator-${config.projectId} {
                display: flex;
                align-items: center;
                gap: 8px;
                margin-bottom: 12px;
            }

            .typing-dots-${config.projectId} {
                display: flex;
                gap: 4px;
            }

            .typing-dot-${config.projectId} {
                width: 6px;
                height: 6px;
                border-radius: 50%;
                background: #9ca3af;
                animation: typing-${config.projectId} 1.4s infinite ease-in-out;
            }

            .typing-dot-${config.projectId}:nth-child(1) { animation-delay: -0.32s; }
            .typing-dot-${config.projectId}:nth-child(2) { animation-delay: -0.16s; }

            @keyframes typing-${config.projectId} {
                0%, 80%, 100% { transform: scale(0.8); opacity: 0.5; }
                40% { transform: scale(1); opacity: 1; }
            }

            .chat-input-container-${config.projectId} {
                padding: 16px;
                border-top: 1px solid #e5e7eb;
                background: white;
            }

            .chat-form-${config.projectId} {
                display: flex;
                gap: 8px;
            }

            .chat-input-${config.projectId} {
                flex: 1;
                padding: 8px 12px;
                border: 1px solid #d1d5db;
                border-radius: 8px;
                font-size: 14px;
                outline: none;
                resize: none;
                height: 40px;
                max-height: 120px;
            }

            .chat-input-${config.projectId}:focus {
                border-color: ${config.primaryColor};
                box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
            }

            .send-button-${config.projectId} {
                padding: 8px 16px;
                background: ${config.primaryColor};
                color: white;
                border: none;
                border-radius: 8px;
                cursor: pointer;
                font-size: 14px;
                font-weight: 500;
            }

            .send-button-${config.projectId}:disabled {
                background: #9ca3af;
                cursor: not-allowed;
            }

            .send-button-${config.projectId}:not(:disabled):hover {
                background: #2563eb;
            }

            @media (max-width: 480px) {
                .floating-chat-widget-${config.projectId} {
                    right: 10px;
                    bottom: 10px;
                }
                
                .chat-container-${config.projectId} {
                    width: calc(100vw - 20px);
                    height: 70vh;
                    ${config.position === 'bottom-right' ? 'right: -10px;' : 'left: -10px;'}
                }
            }
        `;

        // Create and inject styles
        const styleSheet = document.createElement('style');
        styleSheet.textContent = styles;
        document.head.appendChild(styleSheet);

        // Create chat widget HTML
        const chatWidget = document.createElement('div');
        chatWidget.className = `floating-chat-widget-${config.projectId}`;
        chatWidget.innerHTML = `
            <div class="chat-container-${config.projectId}" id="chatContainer-${config.projectId}">
                <div class="chat-header-${config.projectId}">
                    <h3>${config.botName}</h3>
                    <button class="close-button-${config.projectId}" id="closeChat-${config.projectId}">×</button>
                </div>
                <div class="messages-container-${config.projectId}" id="messagesContainer-${config.projectId}">
                    <div class="message-${config.projectId} bot">
                        <div class="avatar-${config.projectId}">${config.botAvatar}</div>
                        <div class="message-content-${config.projectId}">${config.welcomeMessage}</div>
                    </div>
                </div>
                <div class="chat-input-container-${config.projectId}">
                    <form class="chat-form-${config.projectId}" id="chatForm-${config.projectId}">
                        <textarea 
                            class="chat-input-${config.projectId}" 
                            id="chatInput-${config.projectId}" 
                            placeholder="Type your message..." 
                            rows="1"
                        ></textarea>
                        <button type="submit" class="send-button-${config.projectId}" id="sendButton-${config.projectId}">Send</button>
                    </form>
                </div>
            </div>
            <button class="chat-button-${config.projectId}" id="chatButton-${config.projectId}">💬</button>
        `;

        document.body.appendChild(chatWidget);

        // DOM elements
        const chatButton = document.getElementById(`chatButton-${config.projectId}`);
        const chatContainer = document.getElementById(`chatContainer-${config.projectId}`);
        const closeChat = document.getElementById(`closeChat-${config.projectId}`);
        const messagesContainer = document.getElementById(`messagesContainer-${config.projectId}`);
        const chatForm = document.getElementById(`chatForm-${config.projectId}`);
        const chatInput = document.getElementById(`chatInput-${config.projectId}`);
        const sendButton = document.getElementById(`sendButton-${config.projectId}`);

        // State
        let isOpen = false;

        // Functions
        function toggleChat() {
            isOpen = !isOpen;
            if (isOpen) {
                chatContainer.classList.add('open');
                chatInput.focus();
            } else {
                chatContainer.classList.remove('open');
            }
        }

        function addMessage(content, isUser = false) {
            const messageDiv = document.createElement('div');
            messageDiv.className = `message-${config.projectId} ${isUser ? 'user' : 'bot'}`;
            messageDiv.innerHTML = `
                <div class="avatar-${config.projectId}">${isUser ? config.userAvatar : config.botAvatar}</div>
                <div class="message-content-${config.projectId}">${content}</div>
            `;
            messagesContainer.appendChild(messageDiv);
            scrollToBottom();
        }

        function showTypingIndicator() {
            const typingDiv = document.createElement('div');
            typingDiv.className = `typing-indicator-${config.projectId}`;
            typingDiv.id = `typingIndicator-${config.projectId}`;
            typingDiv.innerHTML = `
                <div class="avatar-${config.projectId}">${config.botAvatar}</div>
                <div class="typing-dots-${config.projectId}">
                    <div class="typing-dot-${config.projectId}"></div>
                    <div class="typing-dot-${config.projectId}"></div>
                    <div class="typing-dot-${config.projectId}"></div>
                </div>
            `;
            messagesContainer.appendChild(typingDiv);
            scrollToBottom();
        }

        function hideTypingIndicator() {
            const typingIndicator = document.getElementById(`typingIndicator-${config.projectId}`);
            if (typingIndicator) {
                typingIndicator.remove();
            }
        }

        function scrollToBottom() {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }

        async function sendMessage(message) {
            if (!message.trim()) return;

            // Add user message
            addMessage(message, true);

            // Clear input and disable form
            chatInput.value = '';
            sendButton.disabled = true;
            showTypingIndicator();

            try {
                // Call Sim API directly
                const response = await fetch(config.simWebhookUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-API-Key': config.simApiKey,
                    },
                    body: JSON.stringify({
                        value: message
                    })
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const data = await response.json();
                hideTypingIndicator();
                addMessage(data.content || 'No response received');

            } catch (error) {
                console.error('Chat Widget Error:', error);
                hideTypingIndicator();
                addMessage('Sorry, I encountered an error. Please try again later.');
            } finally {
                sendButton.disabled = false;
                chatInput.focus();
            }
        }

        // Auto-resize textarea
        function autoResize(textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
        }

        // Event listeners
        chatButton.addEventListener('click', toggleChat);
        closeChat.addEventListener('click', toggleChat);

        chatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const message = chatInput.value.trim();
            if (message) {
                sendMessage(message);
            }
        });

        chatInput.addEventListener('input', () => {
            autoResize(chatInput);
            sendButton.disabled = !chatInput.value.trim();
        });

        chatInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                const message = chatInput.value.trim();
                if (message) {
                    sendMessage(message);
                }
            }
        });

        // Close chat when clicking outside
        document.addEventListener('click', (e) => {
            if (isOpen && 
                !chatContainer.contains(e.target) && 
                !chatButton.contains(e.target)) {
                toggleChat();
            }
        });

        // Initialize
        console.log(`🤖 Chat Widget ${config.projectId} loaded successfully!`);
    }

    // Initialize when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();