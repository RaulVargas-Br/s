function showTime() {
    document.getElementById('currentTime').textContent = new Date().toLocaleString('pt-BR');
}

const body = document.body;
const searchInput = document.getElementById('searchInput');
const sections = document.querySelectorAll('.secao[data-tags]');
const toast = document.getElementById('toast');
const modal = document.getElementById('menuModal');
const overlay = document.getElementById('overlay');
const favoritesList = document.getElementById('favoritesList');
const connectionStatus = document.getElementById('connectionStatus');

let fontSize = Number(localStorage.getItem('fontSize') || 16);

function showToast(message) {
    toast.textContent = message;
    toast.classList.remove('hidden');
    clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => toast.classList.add('hidden'), 1800);
}

function applyFontSize() {
    body.style.fontSize = fontSize + 'px';
    localStorage.setItem('fontSize', fontSize);
}

function renderFavorites() {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    favoritesList.innerHTML = favorites.length
        ? favorites.map(item => `<div class="favorite-item">⭐ ${item}</div>`).join('')
        : '<div class="favorite-item">Nenhum favorito salvo.</div>';
    document.getElementById('favoriteCount').textContent = favorites.length;
}

function updateStats() {
    document.getElementById('savedCount').textContent = (localStorage.getItem('notes') ? 1 : 0) + (localStorage.getItem('checklist') ? 1 : 0);
    const visits = Number(localStorage.getItem('visits') || 0);
    document.getElementById('visitCount').textContent = visits;
}

function toggleModal(show) {
    modal.classList.toggle('hidden', !show);
    overlay.classList.toggle('hidden', !show);
}

function updateConnectionStatus() {
    const online = navigator.onLine;
    connectionStatus.textContent = online ? 'Online: você tem acesso completo ao app.' : 'Offline: alguns recursos ainda continuam salvos no navegador.';
    connectionStatus.style.color = online ? 'var(--success)' : 'var(--warning-border)';
}

showTime();
setInterval(showTime, 1000);

localStorage.setItem('visits', String(Number(localStorage.getItem('visits') || 0) + 1));
updateStats();
renderFavorites();
applyFontSize();
updateConnectionStatus();

const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') body.classList.add('dark');

searchInput.addEventListener('input', () => {
    const value = searchInput.value.toLowerCase().trim();
    sections.forEach(section => {
        const tags = section.getAttribute('data-tags');
        const text = section.innerText.toLowerCase();
        section.classList.toggle('hidden', value && !tags.includes(value) && !text.includes(value));
    });
});

document.getElementById('toggleTheme').addEventListener('click', () => {
    body.classList.toggle('dark');
    localStorage.setItem('theme', body.classList.contains('dark') ? 'dark' : 'light');
});

document.getElementById('fontMinus').addEventListener('click', () => {
    fontSize = Math.max(14, fontSize - 1);
    applyFontSize();
});

document.getElementById('fontPlus').addEventListener('click', () => {
    fontSize = Math.min(22, fontSize + 1);
    applyFontSize();
});

document.getElementById('readAloud').addEventListener('click', () => {
    const text = document.body.innerText.replace(/\s+/g, ' ').trim();
    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = 'pt-BR';
    speechSynthesis.cancel();
    speechSynthesis.speak(speech);
    showToast('Lendo conteúdo...');
});

document.querySelectorAll('[data-copy]').forEach(button => {
    button.addEventListener('click', async () => {
        await navigator.clipboard.writeText(button.getAttribute('data-copy'));
        showToast('Dica copiada!');
    });
});

document.querySelectorAll('[data-call]').forEach(button => {
    button.addEventListener('click', () => window.location.href = `tel:${button.getAttribute('data-call')}`);
});

document.getElementById('saveNotes').addEventListener('click', () => {
    localStorage.setItem('notes', document.getElementById('notes').value);
    updateStats();
    showToast('Notas salvas!');
});

document.getElementById('saveChecklist').addEventListener('click', () => {
    const items = [...document.querySelectorAll('.checklist input')].map(cb => cb.checked);
    localStorage.setItem('checklist', JSON.stringify(items));
    updateStats();
    showToast('Progresso salvo!');
});

window.addEventListener('load', () => {
    document.getElementById('notes').value = localStorage.getItem('notes') || '';
    const saved = JSON.parse(localStorage.getItem('checklist') || '[]');
    document.querySelectorAll('.checklist input').forEach((cb, i) => cb.checked = !!saved[i]);
    renderFavorites();
    updateStats();
    updateConnectionStatus();
});

document.querySelectorAll('[data-favorite]').forEach(btn => {
    btn.addEventListener('click', () => {
        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        const item = btn.getAttribute('data-favorite');
        const index = favorites.indexOf(item);
        if (index >= 0) {
            favorites.splice(index, 1);
            btn.textContent = '☆';
        } else {
            favorites.push(item);
            btn.textContent = '★';
        }
        localStorage.setItem('favorites', JSON.stringify(favorites));
        renderFavorites();
        showToast('Favoritos atualizados!');
    });
});

document.getElementById('openMenu').addEventListener('click', () => toggleModal(true));
document.getElementById('closeMenu').addEventListener('click', () => toggleModal(false));
overlay.addEventListener('click', () => toggleModal(false));

document.querySelectorAll('[data-scroll]').forEach(btn => {
    btn.addEventListener('click', () => {
        document.getElementById(btn.getAttribute('data-scroll')).scrollIntoView({ behavior: 'smooth' });
        toggleModal(false);
    });
});

const backToTop = document.getElementById('backToTop');
window.addEventListener('scroll', () => {
    backToTop.style.display = window.scrollY > 300 ? 'block' : 'none';
});
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

window.addEventListener('online', updateConnectionStatus);
window.addEventListener('offline', updateConnectionStatus);