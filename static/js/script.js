// Variáveis globais
let currentSlide = 0;
const slides = document.querySelectorAll('.slide');
const totalSlides = slides.length;

// Elementos da interface
const currentSlideElement = document.getElementById('current-slide');
const totalSlidesElement = document.getElementById('total-slides');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const fullscreenBtn = document.getElementById('fullscreen-btn');

// Inicialização
function init() {
    totalSlidesElement.textContent = totalSlides;
    showSlide(0);
    
    // Event listeners
    prevBtn.addEventListener('click', previousSlide);
    nextBtn.addEventListener('click', nextSlide);
    fullscreenBtn.addEventListener('click', toggleFullscreen);
    
    // Controles de teclado
    document.addEventListener('keydown', handleKeydown);
    
    // Controle por clique na tela
    document.addEventListener('click', handleScreenClick);
    
    console.log('🎯 CyberHealth Defense - Apresentação carregada!');
    console.log('📋 Controles disponíveis:');
    console.log('   → Setas ← → ou clique nas laterais para navegar');
    console.log('   → Barra de espaço para próximo slide');
    console.log('   → Tecla "F" para tela cheia');
    console.log('   → ESC para sair da tela cheia');
}

// Função para mostrar slide específico
function showSlide(index) {
    // Remove classes de todos os slides
    slides.forEach((slide, i) => {
        slide.classList.remove('active', 'prev');
        
        if (i === index) {
            slide.classList.add('active');
        } else if (i < index) {
            slide.classList.add('prev');
        }
    });
    
    // Atualiza contador
    currentSlideElement.textContent = index + 1;
    
    // Log para debug
    console.log(`Slide atual: ${index + 1}/${totalSlides}`);
}

// Próximo slide
function nextSlide() {
    currentSlide = (currentSlide + 1) % totalSlides;
    showSlide(currentSlide);
}

// Slide anterior
function previousSlide() {
    currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
    showSlide(currentSlide);
}

// Ir para slide específico
function goToSlide(slideNumber) {
    if (slideNumber >= 0 && slideNumber < totalSlides) {
        currentSlide = slideNumber;
        showSlide(currentSlide);
    }
}

// Toggle tela cheia
function toggleFullscreen() {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen()
            .then(() => {
                fullscreenBtn.textContent = 'Sair Tela Cheia';
                console.log('Modo tela cheia ativado');
            })
            .catch(err => {
                console.error('Erro ao entrar em tela cheia:', err);
            });
    } else {
        document.exitFullscreen()
            .then(() => {
                fullscreenBtn.textContent = 'Tela Cheia';
                console.log('Modo tela cheia desativado');
            })
            .catch(err => {
                console.error('Erro ao sair da tela cheia:', err);
            });
    }
}

// Controles de teclado
function handleKeydown(event) {
    switch(event.key) {
        case 'ArrowRight':
        case ' ': // Barra de espaço
            event.preventDefault();
            nextSlide();
            break;
        case 'ArrowLeft':
            event.preventDefault();
            previousSlide();
            break;
        case 'f':
        case 'F':
            event.preventDefault();
            toggleFullscreen();
            break;
        case 'Escape':
            if (document.fullscreenElement) {
                document.exitFullscreen();
            }
            break;
        case 'Home':
            event.preventDefault();
            goToSlide(0);
            break;
        case 'End':
            event.preventDefault();
            goToSlide(totalSlides - 1);
            break;
        // Números 1-9 para ir direto aos slides
        case '1':
        case '2':
        case '3':
        case '4':
        case '5':
        case '6':
        case '7':
        case '8':
        case '9':
            event.preventDefault();
            const slideNum = parseInt(event.key) - 1;
            if (slideNum < totalSlides) {
                goToSlide(slideNum);
            }
            break;
    }
}

// Controle por clique na tela
function handleScreenClick(event) {
    // Não processar cliques nos botões de controle
    if (event.target.classList.contains('control-btn') || 
        event.target.closest('.controls') || 
        event.target.closest('.slide-counter')) {
        return;
    }
    
    const rect = document.body.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const screenWidth = rect.width;
    
    // Clique na metade direita = próximo slide
    // Clique na metade esquerda = slide anterior
    if (clickX > screenWidth / 2) {
        nextSlide();
    } else {
        previousSlide();
    }
}

// Auto-play funcionalidade (opcional)
let autoPlayEnabled = false;
let autoPlayInterval;

function startAutoPlay(intervalSeconds = 10) {
    if (autoPlayEnabled) return;
    
    autoPlayEnabled = true;
    autoPlayInterval = setInterval(() => {
        nextSlide();
    }, intervalSeconds * 1000);
    
    console.log(`Auto-play iniciado: ${intervalSeconds}s por slide`);
}

function stopAutoPlay() {
    if (!autoPlayEnabled) return;
    
    autoPlayEnabled = false;
    clearInterval(autoPlayInterval);
    console.log('Auto-play parado');
}

function toggleAutoPlay(intervalSeconds = 10) {
    if (autoPlayEnabled) {
        stopAutoPlay();
    } else {
        startAutoPlay(intervalSeconds);
    }
}

// Funções utilitárias para apresentação
function resetPresentation() {
    goToSlide(0);
    stopAutoPlay();
    console.log('Apresentação reiniciada');
}

function getSlideInfo() {
    return {
        current: currentSlide + 1,
        total: totalSlides,
        percentage: Math.round(((currentSlide + 1) / totalSlides) * 100)
    };
}

// Event listener para mudanças de tela cheia
document.addEventListener('fullscreenchange', () => {
    if (document.fullscreenElement) {
        fullscreenBtn.textContent = 'Sair Tela Cheia';
    } else {
        fullscreenBtn.textContent = 'Tela Cheia';
    }
});

// Prevenir zoom acidental
document.addEventListener('wheel', (event) => {
    if (event.ctrlKey) {
        event.preventDefault();
    }
}, { passive: false });

// Controle de gestos touch para mobile
let touchStartX = 0;
let touchEndX = 0;

document.addEventListener('touchstart', (event) => {
    touchStartX = event.changedTouches[0].screenX;
});

document.addEventListener('touchend', (event) => {
    touchEndX = event.changedTouches[0].screenX;
    handleSwipe();
});

function handleSwipe() {
    const swipeDistance = touchStartX - touchEndX;
    const minSwipeDistance = 50;
    
    if (Math.abs(swipeDistance) > minSwipeDistance) {
        if (swipeDistance > 0) {
            // Swipe para esquerda = próximo slide
            nextSlide();
        } else {
            // Swipe para direita = slide anterior
            previousSlide();
        }
    }
}

// Funções expostas globalmente para debug/controle externo
window.presentationControls = {
    nextSlide,
    previousSlide,
    goToSlide,
    toggleFullscreen,
    startAutoPlay,
    stopAutoPlay,
    toggleAutoPlay,
    resetPresentation,
    getSlideInfo
};

// Inicializar quando DOM estiver carregado
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

// Dicas de apresentação no console
setTimeout(() => {
    console.log(`
🎯 DICAS PARA APRESENTAR:

1. CONTROLES DISPONÍVEIS:
   → Setas ← → ou clique nas laterais para navegar
   → Barra de espaço para próximo slide
   → Tecla 'F' para tela cheia
   → Números 1-9 para ir direto aos slides
   → Swipe no mobile

2. RITMO DA APRESENTAÇÃO:
   → Slide 1: Pausa dramática no "VIDAS EM RISCO"
   → Slide 2: Enfatizar os números com voz grave
   → Slide 6: Demonstrar confiança no produto
   → Slide 11: Tom emocional e visionário

3. DISTRIBUIÇÃO DA EQUIPE:
   → CEO: Slides 1, 3, 11, 12 (abertura e fechamento)
   → CTO: Slides 2, 6, 9 (problema e solução técnica)
   → COO: Slides 7, 8 (negócio e operações)  
   → CMO: Slides 4, 5, 8, 10 (marketing e mercado)

4. COMANDOS ESPECIAIS:
   → presentationControls.startAutoPlay(10) - Auto-play
   → presentationControls.resetPresentation() - Reiniciar
   → presentationControls.getSlideInfo() - Info atual

🚀 ESSA VAGA JÁ É DE VOCÊS!
    `);
}, 2000);