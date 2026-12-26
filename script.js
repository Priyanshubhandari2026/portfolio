document.addEventListener('DOMContentLoaded', () => {
    // Smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetSection = document.querySelector(targetId);
            if (targetSection) {
                e.preventDefault();
                targetSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Dark / Light Mode Toggle
    const themeToggle = document.getElementById('theme-toggle');
    const root = document.documentElement;

    function readSavedTheme() {
        try {
            return localStorage.getItem('theme');
        } catch (_) {
            return null;
        }
    }

    function writeSavedTheme(theme) {
        try {
            localStorage.setItem('theme', theme);
        } catch (_) {}
    }

    function setTheme(theme) {
        const isDark = theme === 'dark';
        if (isDark) {
            root.setAttribute('data-theme', 'dark');
            if (themeToggle) themeToggle.textContent = '☀️';
        } else {
            root.removeAttribute('data-theme');
            if (themeToggle) themeToggle.textContent = '🌙';
        }
        if (themeToggle) themeToggle.setAttribute('aria-pressed', String(isDark));
        writeSavedTheme(theme);
    }

    setTheme(readSavedTheme() === 'dark' ? 'dark' : 'light');

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            setTheme(nextTheme);
        });
    }

    // Scroll reveal for sections
    const reveals = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && reveals.length) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        reveals.forEach(el => observer.observe(el));
    } else {
        reveals.forEach(el => el.classList.add('is-visible'));
    }

    // Subtle pointer tilt on framed photo only (cards keep their sway & notebook layers intact)
    document.querySelectorAll('.photo-frame').forEach(frame => {
        frame.addEventListener('pointermove', (e) => {
            const rect = frame.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width - 0.5;
            const py = (e.clientY - rect.top) / rect.height - 0.5;
            frame.style.transform = `perspective(700px) rotateX(${(-py * 5).toFixed(2)}deg) rotateY(${(px * 6).toFixed(2)}deg)`;
        });

        frame.addEventListener('pointerleave', () => {
            frame.style.transform = '';
        });
    });

    // Snow / paper-dust fall animation
    const snowCanvas = document.getElementById('snow-canvas');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (snowCanvas && !prefersReducedMotion) {
        const ctx = snowCanvas.getContext('2d');
        let width = 0;
        let height = 0;
        const flakes = [];
        const FLAKE_COUNT = 55;

        function resizeSnow() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            snowCanvas.width = Math.floor(width * dpr);
            snowCanvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }

        function createFlake(randomY = false) {
            return {
                x: Math.random() * width,
                y: randomY ? Math.random() * height : -12,
                r: 1.4 + Math.random() * 2.8,
                speedY: 0.65 + Math.random() * 1.35,
                drift: (Math.random() - 0.5) * 0.7,
                phase: Math.random() * Math.PI * 2,
                alpha: 0.25 + Math.random() * 0.55
            };
        }

        resizeSnow();
        for (let i = 0; i < FLAKE_COUNT; i++) {
            flakes.push(createFlake(true));
        }

        window.addEventListener('resize', resizeSnow);

        function drawSnow() {
            ctx.clearRect(0, 0, width, height);
            const isDark = root.getAttribute('data-theme') === 'dark';

            for (const f of flakes) {
                f.phase += 0.018;
                f.y += f.speedY;
                f.x += f.drift + Math.sin(f.phase) * 0.35;

                if (f.y > height + 12) {
                    Object.assign(f, createFlake(false));
                }
                if (f.x < -12) f.x = width + 12;
                if (f.x > width + 12) f.x = -12;

                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
                ctx.fillStyle = isDark
                    ? `rgba(244, 230, 231, ${f.alpha})`
                    : `rgba(166, 28, 36, ${f.alpha * 0.28})`;
                ctx.fill();
            }

            requestAnimationFrame(drawSnow);
        }

        requestAnimationFrame(drawSnow);
    }

    // Scroll progress bar
    const progressBar = document.querySelector('.scroll-progress');
    if (progressBar) {
        const updateProgress = () => {
            const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
            const pct = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
            progressBar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
        };
        window.addEventListener('scroll', updateProgress, { passive: true });
        updateProgress();
    }

    // One-click copy email
    const copyBtn = document.getElementById('copy-email');
    if (copyBtn) {
        copyBtn.addEventListener('click', async () => {
            const email = 'bhandaripriyanshu414@gmail.com';
            try {
                await navigator.clipboard.writeText(email);
                const oldText = copyBtn.textContent;
                copyBtn.textContent = 'Copied!';
                setTimeout(() => { copyBtn.textContent = oldText; }, 1500);
            } catch (_) {}
        });
    }
});