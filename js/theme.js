(function () {
    const html = document.documentElement;
  
    function applyTheme(theme) {
        if (theme === 'dark') html.classList.add('dark');
        else html.classList.remove('dark');
    }
  
    function currentTheme() {
        if (!('theme' in localStorage)) {
            return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        return localStorage.theme;
    }
  
    function setTheme(theme) {
        localStorage.theme = theme;
        applyTheme(theme);
        updateToggleLabel(theme);
    }
  
    function toggleTheme() {
        setTheme(currentTheme() === 'dark' ? 'light' : 'dark');
    }
  
    function updateToggleLabel(theme) {
        const btn = document.getElementById('themeToggle');
        if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
  
    function ensureButton() {
        let btn = document.getElementById('themeToggle');
        if (!btn) {
            const nav = document.querySelector('header nav');
            if (!nav) return;
            btn = document.createElement('button');
            btn.id = 'themeToggle';
            btn.className = 'px-3 py-2 rounded-full bg-gray-200 dark:bg-white/10 hover:bg-gray-300 dark:hover:bg-white/20 transition';
            nav.appendChild(btn);
        }
        btn.addEventListener('click', toggleTheme);
    }
  
    window.addEventListener('storage', (e) => {
        if (e.key === 'theme') {
            applyTheme(e.newValue);
            updateToggleLabel(e.newValue);
        }
    });
  
    document.addEventListener('DOMContentLoaded', () => {
        applyTheme(currentTheme());
        ensureButton();
        updateToggleLabel(currentTheme());
        const y = document.getElementById('year');
        if (y) y.textContent = new Date().getFullYear();
    });
})();
  