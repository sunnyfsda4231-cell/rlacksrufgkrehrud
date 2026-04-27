// State Management
const state = {
    currentView: 'home', // home, story, quiz, chat, result, game
    currentStoryId: null,
    quizScore: 0,
    currentQuestionIndex: 0
};

// DOM Elements
const appContainer = document.getElementById('app');

// Router/Renderer
function render() {
    appContainer.innerHTML = '';
    updateGlobalHomeBtn();
    
    switch(state.currentView) {
        case 'home':
            renderHome();
            break;
        case 'story':
            renderStory();
            break;
        case 'quiz':
            renderQuiz();
            break;
        case 'result':
            renderResult();
            break;
        case 'chat':
            renderChat();
            break;
        case 'game':
            renderGame();
            break;
        default:
            renderHome();
    }
}

function updateGlobalHomeBtn() {
    let btn = document.getElementById('global-home-btn');
    if (state.currentView === 'home') {
        if (btn) btn.remove();
    } else {
        if (!btn) {
            btn = document.createElement('button');
            btn.id = 'global-home-btn';
            btn.className = 'global-home-btn fade-in';
            btn.innerHTML = '<i class="fas fa-home"></i>';
            btn.onclick = () => navigateTo('home');
            document.body.appendChild(btn);
        }
    }
}

// Navigators
function navigateTo(view, storyId = null) {
    state.currentView = view;
    if (storyId) state.currentStoryId = storyId;
    
    // Reset state when navigating to new features
    if (view === 'quiz') {
        state.currentQuestionIndex = 0;
        state.quizScore = 0;
    }
    
    render();
}

// View: Home
function renderHome() {
    const header = document.createElement('div');
    header.className = 'app-header';
    header.innerHTML = `
        <h1>✨ 동화 놀이터 ✨</h1>
        <p>재미있는 이야기를 읽고 퀴즈도 풀며 놀아봐요!</p>
    `;
    
    const grid = document.createElement('div');
    grid.className = 'story-grid';
    
    Object.values(storiesData).forEach(story => {
        const card = document.createElement('div');
        card.className = 'glass-panel story-card fade-in';
        card.onclick = () => navigateTo('story', story.id);
        
        card.innerHTML = `
            <div class="story-image" style="background-image: url('${story.image}')"></div>
            <div class="story-content">
                <h2 class="story-title">${story.title}</h2>
                <div class="btn btn-primary mt-4">
                    <i class="fas fa-book-open"></i> 읽어보기
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
    
    appContainer.appendChild(header);
    appContainer.appendChild(grid);
}

// View: Story
function renderStory() {
    const story = storiesData[state.currentStoryId];
    
    const container = document.createElement('div');
    container.className = 'glass-panel story-reader fade-in';
    
    container.innerHTML = `
        <div class="mb-6">
            <button class="btn btn-outline" onclick="navigateTo('home')">
                <i class="fas fa-arrow-left"></i> 뒤로 가기
            </button>
        </div>
        <div class="story-image mb-8" style="background-image: url('${story.image}'); height: 300px; border-radius: var(--radius-lg);"></div>
        <h1 class="text-center mb-8" style="font-size: 3rem; color: var(--accent);">${story.title}</h1>
        <div class="story-text">
            ${story.content}
        </div>
        <div class="action-buttons">
            <button class="btn btn-secondary" onclick="navigateTo('chat')">
                <i class="fas fa-comments"></i> 챗봇과 이야기하기
            </button>
            <button class="btn btn-primary" onclick="navigateTo('quiz')">
                <i class="fas fa-question-circle"></i> 퀴즈 풀기
            </button>
            <button class="btn btn-outline" style="background: var(--tertiary); border: none;" onclick="navigateTo('game')">
                <i class="fas fa-puzzle-piece"></i> 같은 그림 찾기
            </button>
        </div>
    `;
    
    appContainer.appendChild(container);
}

// View: Quiz
function renderQuiz() {
    const story = storiesData[state.currentStoryId];
    const question = story.quiz[state.currentQuestionIndex];
    const progress = ((state.currentQuestionIndex) / story.quiz.length) * 100;
    
    const container = document.createElement('div');
    container.className = 'glass-panel quiz-container fade-in';
    
    container.innerHTML = `
        <div class="quiz-header">
            <h3>재미있는 퀴즈 시간!</h3>
            <span>문제 ${state.currentQuestionIndex + 1} / ${story.quiz.length}</span>
        </div>
        <div class="progress-bar">
            <div class="progress-fill" style="width: ${progress}%"></div>
        </div>
        <h2 class="question-text">${question.question}</h2>
        <div class="options-grid" id="options-container">
            <!-- Options injected here -->
        </div>
    `;
    
    appContainer.appendChild(container);
    
    const optionsContainer = document.getElementById('options-container');
    question.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerHTML = `${index + 1}. ${opt}`;
        
        btn.onclick = () => handleAnswer(index, question.answer, btn);
        optionsContainer.appendChild(btn);
    });
}

function handleAnswer(selectedIndex, correctIndex, buttonEl) {
    // Disable all buttons
    const buttons = document.querySelectorAll('.option-btn');
    buttons.forEach(btn => btn.style.pointerEvents = 'none');
    
    if (selectedIndex === correctIndex) {
        buttonEl.classList.add('correct');
        state.quizScore++;
        
        // Correct animation/sound effect could go here
        buttonEl.innerHTML += ' <i class="fas fa-check-circle" style="float:right;"></i>';
    } else {
        buttonEl.classList.add('wrong');
        buttons[correctIndex].classList.add('correct');
        
        buttonEl.innerHTML += ' <i class="fas fa-times-circle" style="float:right;"></i>';
    }
    
    setTimeout(() => {
        state.currentQuestionIndex++;
        const story = storiesData[state.currentStoryId];
        
        if (state.currentQuestionIndex >= story.quiz.length) {
            navigateTo('result');
        } else {
            renderQuiz();
        }
    }, 1500);
}

// View: Result
function renderResult() {
    const story = storiesData[state.currentStoryId];
    const total = story.quiz.length;
    
    const container = document.createElement('div');
    container.className = 'glass-panel quiz-container result-screen fade-in';
    
    let message = '';
    if (state.quizScore === total) {
        message = "최고예요! 완벽하게 맞혔어요! 🌟";
    } else if (state.quizScore >= total / 2) {
        message = "참 잘했어요! 조금만 더 읽어볼까요? 😊";
    } else {
        message = "괜찮아요! 다시 한 번 이야기를 읽어보아요! 📚";
    }
    
    container.innerHTML = `
        <h2 class="mb-4">퀴즈 결과</h2>
        <div class="score-display">
            ${state.quizScore} / ${total}
        </div>
        <p class="text-center mb-8" style="font-size: 1.5rem;">${message}</p>
        
        <div class="action-buttons">
            <button class="btn btn-outline" onclick="navigateTo('story')">
                <i class="fas fa-book-open"></i> 다시 읽기
            </button>
            <button class="btn btn-primary" onclick="navigateTo('home')">
                <i class="fas fa-home"></i> 홈으로 가기
            </button>
        </div>
    `;
    
    appContainer.appendChild(container);
}

// View: Chat
function renderChat() {
    const story = storiesData[state.currentStoryId];
    
    const container = document.createElement('div');
    container.className = 'glass-panel chat-container fade-in';
    
    container.innerHTML = `
        <div class="quiz-header">
            <h3><i class="fas fa-robot"></i> ${story.title} 요정</h3>
            <button class="btn btn-outline" style="padding: 5px 15px; font-size: 0.9rem;" onclick="navigateTo('story')">닫기</button>
        </div>
        
        <div class="chat-messages" id="chat-messages">
            <div class="message bot">
                ${story.chatResponses['안녕']}
            </div>
        </div>
        
        <div class="chat-suggestions" id="chat-suggestions">
            <!-- Suggestions injected here -->
        </div>
        
        <div class="chat-input-area">
            <input type="text" id="chat-input" class="chat-input" placeholder="궁금한 것을 물어보세요..." autocomplete="off">
            <button class="btn btn-primary btn-icon" onclick="sendMessage()">
                <i class="fas fa-paper-plane"></i>
            </button>
        </div>
    `;
    
    appContainer.appendChild(container);
    
    const suggestionsContainer = document.getElementById('chat-suggestions');
    story.chatSuggestions.forEach(text => {
        const chip = document.createElement('div');
        chip.className = 'suggestion-chip';
        chip.textContent = text;
        chip.onclick = () => {
            document.getElementById('chat-input').value = text;
            sendMessage();
        };
        suggestionsContainer.appendChild(chip);
    });
    
    // Enter key support
    document.getElementById('chat-input').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
}

function sendMessage() {
    const input = document.getElementById('chat-input');
    const text = input.value.trim();
    if (!text) return;
    
    const messagesContainer = document.getElementById('chat-messages');
    
    // Add user message
    const userMsg = document.createElement('div');
    userMsg.className = 'message user';
    userMsg.textContent = text;
    messagesContainer.appendChild(userMsg);
    
    input.value = '';
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // Add bot thinking state
    const botMsg = document.createElement('div');
    botMsg.className = 'message bot';
    botMsg.innerHTML = '<i class="fas fa-ellipsis-h" style="color: #ccc;"></i>';
    messagesContainer.appendChild(botMsg);
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
    
    // Process response (simulated logic)
    setTimeout(() => {
        const story = storiesData[state.currentStoryId];
        let reply = story.chatResponses['default'];
        
        // Simple keyword matching
        for (const [key, value] of Object.entries(story.chatResponses)) {
            if (key !== 'default' && key !== '안녕' && text.includes(key)) {
                reply = value;
                break;
            }
        }
        
        botMsg.innerHTML = reply;
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, 1000);
}

// View: Game
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let matchedCount = 0;

function renderGame() {
    const story = storiesData[state.currentStoryId];
    // Define emojis based on story
    let items = [];
    if (state.currentStoryId === 'kongji') {
        items = ['🐸', '🌸', '🎎', '🍚'];
    } else {
        items = ['🦊', '🌹', '👑', '⭐'];
    }
    
    // Create pairs and shuffle
    const cards = [...items, ...items];
    cards.sort(() => Math.random() - 0.5);
    
    firstCard = null;
    secondCard = null;
    lockBoard = false;
    matchedCount = 0;
    
    const container = document.createElement('div');
    container.className = 'glass-panel game-container fade-in';
    
    container.innerHTML = `
        <div class="quiz-header">
            <h3><i class="fas fa-puzzle-piece"></i> 같은 그림 찾기</h3>
            <button class="btn btn-outline" style="padding: 5px 15px; font-size: 0.9rem;" onclick="navigateTo('story')">돌아가기</button>
        </div>
        <div class="game-stats" id="game-message">
            카드를 뒤집어 같은 그림을 찾아보세요!
        </div>
        <div class="memory-grid" id="memory-grid">
            <!-- Cards will be injected here -->
        </div>
    `;
    
    appContainer.appendChild(container);
    
    const grid = document.getElementById('memory-grid');
    cards.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = 'memory-card';
        card.dataset.item = item;
        
        card.innerHTML = `
            <div class="memory-card-face memory-card-front">?</div>
            <div class="memory-card-face memory-card-back">${item}</div>
        `;
        
        card.onclick = () => flipCard(card);
        grid.appendChild(card);
    });
}

function flipCard(card) {
    if (lockBoard) return;
    if (card === firstCard) return;
    if (card.classList.contains('flipped')) return;
    
    card.classList.add('flipped');
    
    if (!firstCard) {
        firstCard = card;
        return;
    }
    
    secondCard = card;
    checkForMatch();
}

function checkForMatch() {
    const isMatch = firstCard.dataset.item === secondCard.dataset.item;
    
    if (isMatch) {
        disableCards();
    } else {
        unflipCards();
    }
}

function disableCards() {
    matchedCount += 2;
    firstCard = null;
    secondCard = null;
    
    if (matchedCount === 8) {
        document.getElementById('game-message').innerHTML = '<span style="color: var(--primary)">축하합니다! 모두 찾았어요! 🎉</span>';
    }
}

function unflipCards() {
    lockBoard = true;
    
    setTimeout(() => {
        firstCard.classList.remove('flipped');
        secondCard.classList.remove('flipped');
        
        firstCard = null;
        secondCard = null;
        lockBoard = false;
    }, 1000);
}

// Initializing the App
window.addEventListener('DOMContentLoaded', () => {
    render();
});
