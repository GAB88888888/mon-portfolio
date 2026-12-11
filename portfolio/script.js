/* ==========================================================
   Portfolio – Gabriel TRICHARD
   ========================================================== */

const hero = document.querySelector('.hero');
const navbar = document.getElementById('navbar');
const links = [...navbar.querySelectorAll('a')];
const indicator = navbar.querySelector('.nav-indicator');
const sections = links.map(link => document.querySelector(link.getAttribute('href')));

/* ---------- Effet de parallaxe sur le titre (souris uniquement) ---------- */

const sourisPrecise = window.matchMedia('(hover: hover) and (pointer: fine)');
const animationsReduites = window.matchMedia('(prefers-reduced-motion: reduce)');
let frameHero = 0;

document.addEventListener('mousemove', e => {
    if (!sourisPrecise.matches || animationsReduites.matches) return;

    cancelAnimationFrame(frameHero);
    frameHero = requestAnimationFrame(() => {
        const x = (e.clientX - window.innerWidth / 2) / 60;
        const y = (e.clientY - window.innerHeight / 2) / 60;
        hero.style.transform = `translate(${x}px, ${y}px)`;
    });
});

/* ---------- Barre de navigation : défilement + indicateur ---------- */

let lienActif = null;
let defilementAuto = false;
let minuteurDefilement = 0;

function placerIndicateur(link) {
    lienActif = link;
    if (!link) {
        indicator.style.width = '0';
        return;
    }
    indicator.style.width = link.offsetWidth + 'px';
    indicator.style.left = link.offsetLeft + 'px';
}

function finDefilementAuto() {
    defilementAuto = false;
    clearTimeout(minuteurDefilement);
}

links.forEach((link, i) => {
    link.addEventListener('click', e => {
        e.preventDefault();

        const top = sections[i].getBoundingClientRect().top + window.scrollY - navbar.offsetHeight;

        // Pendant le défilement, l'indicateur reste sur le lien cliqué
        defilementAuto = true;
        clearTimeout(minuteurDefilement);
        minuteurDefilement = setTimeout(finDefilementAuto, 1500);

        window.scrollTo({ top, behavior: 'smooth' });
        placerIndicateur(link);
    });
});

// L'indicateur suit la section visible pendant le défilement
function mettreAJourIndicateur() {
    if (defilementAuto) return;

    const repere = window.scrollY + navbar.offsetHeight + window.innerHeight / 3;
    const enBasDePage = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    let courant = null;

    if (enBasDePage) {
        courant = links[links.length - 1];
    } else {
        sections.forEach((section, i) => {
            if (section.offsetTop <= repere) courant = links[i];
        });
    }

    if (courant !== lienActif) placerIndicateur(courant);
}

let frameScroll = 0;
window.addEventListener('scroll', () => {
    cancelAnimationFrame(frameScroll);
    frameScroll = requestAnimationFrame(mettreAJourIndicateur);
}, { passive: true });

window.addEventListener('scrollend', () => {
    finDefilementAuto();
    mettreAJourIndicateur();
});

// Recalcule la position de l'indicateur si la taille des liens change
window.addEventListener('resize', () => placerIndicateur(lienActif));
if (document.fonts) document.fonts.ready.then(() => placerIndicateur(lienActif));
mettreAJourIndicateur();

/* ---------- CV : fenêtre plein écran ---------- */

const cvModal = document.getElementById('cvModal');
const cvApercu = document.querySelector('.cv-preview');
const cvFermer = cvModal.querySelector('.close-btn');

function openCV() {
    cvModal.classList.add('ouvert');
    document.body.style.overflow = 'hidden';
    cvFermer.focus({ preventScroll: true });
}

function closeCV() {
    cvModal.classList.remove('ouvert');
    document.body.style.overflow = '';
    cvApercu.focus({ preventScroll: true });
}

cvApercu.addEventListener('click', openCV);
cvFermer.addEventListener('click', closeCV);

// Fermer en cliquant à côté ou avec la touche Échap
cvModal.addEventListener('click', e => {
    if (e.target === cvModal) closeCV();
});

document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && cvModal.classList.contains('ouvert')) closeCV();
});

/* ---------- Vidéo du jeu Java : pause au clic, plein écran au double-clic ---------- */

const video = document.getElementById('myVideo');

video.addEventListener('click', () => {
    if (video.paused) {
        video.play().catch(() => {});
    } else {
        video.pause();
    }
});

video.addEventListener('dblclick', () => {
    const pleinEcran = video.requestFullscreen
        || video.webkitRequestFullscreen
        || video.mozRequestFullScreen
        || video.msRequestFullscreen;

    if (pleinEcran) {
        const resultat = pleinEcran.call(video);
        if (resultat && resultat.catch) resultat.catch(() => {});
    } else if (video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen(); // iPhone
    }
});
