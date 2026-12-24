const pageLoader = document.createElement('div');
const loaderStartedAt = Date.now();
let loaderDismissed = false;

pageLoader.className = 'page-loader';
pageLoader.setAttribute('aria-hidden', 'true');
pageLoader.innerHTML = `
    <div class="page-loader-inner">
        <div class="page-loader-header">
            <span class="loading-shape loading-brand"></span>
            <span class="loading-shape loading-nav"></span>
            <span class="loading-shape loading-search"></span>
        </div>
        <div class="page-loader-hero">
            <div class="page-loader-copy">
                <span class="loading-shape loading-eyebrow"></span>
                <span class="loading-shape loading-title"></span>
                <span class="loading-shape loading-title loading-title-short"></span>
                <span class="loading-shape loading-description"></span>
                <span class="loading-shape loading-description loading-description-short"></span>
                <span class="loading-shape loading-button"></span>
            </div>
            <span class="loading-shape loading-visual"></span>
        </div>
        <div class="page-loader-section">
            <span class="loading-shape loading-heading"></span>
            <span class="loading-shape loading-row"></span>
            <span class="loading-shape loading-row"></span>
        </div>
    </div>
`;
document.body.append(pageLoader);

const dismissPageLoader = () => {
    if (loaderDismissed) {
        return;
    }

    loaderDismissed = true;
    const remaining = Math.max(0, 320 - (Date.now() - loaderStartedAt));

    window.setTimeout(() => {
        pageLoader.classList.add('is-hidden');
        window.setTimeout(() => pageLoader.remove(), 300);
    }, remaining);
};

window.addEventListener('load', dismissPageLoader, { once: true });
window.setTimeout(dismissPageLoader, 1200);
if (document.readyState === 'complete') {
    dismissPageLoader();
}

document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element)) {
        return;
    }

    const control = event.target.closest('button, a.button, .site-nav a, .rayon-row');
    if (!control || control.hasAttribute('disabled')) {
        return;
    }

    control.classList.remove('is-clicking');
    void control.offsetWidth;
    control.classList.add('is-clicking');
    control.addEventListener('animationend', () => {
        control.classList.remove('is-clicking');
    }, { once: true });
});

document.querySelectorAll('.image-skeleton').forEach((skeleton) => {
    const image = skeleton.querySelector('img');

    if (!image) {
        return;
    }

    const finishLoading = () => {
        skeleton.classList.remove('is-loading');
        skeleton.classList.add('is-loaded');
    };

    skeleton.classList.add('is-loading');

    if (image.complete) {
        finishLoading();
        if (image.naturalWidth === 0) {
            skeleton.classList.add('is-error');
        }
    } else {
        image.addEventListener('load', finishLoading, { once: true });
        image.addEventListener('error', () => {
            skeleton.classList.remove('is-loading');
            skeleton.classList.add('is-error');
        }, { once: true });
    }
});

document.querySelectorAll('[data-current-year]').forEach((year) => {
    year.textContent = new Date().getFullYear();
});

const bookGrid = document.querySelector('.book-grid');

if (bookGrid) {
    const params = new URLSearchParams(window.location.search);
    const query = (params.get('q') || '').trim();
    const searchInput = document.querySelector('#recherche');
    const cards = [...bookGrid.querySelectorAll('.book-card')];
    const emptyState = document.querySelector('.empty-state');
    const heading = document.querySelector('[data-results-heading]');
    const message = document.querySelector('[data-results-message]');
    const normalize = (value) => value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLocaleLowerCase('fr');

    if (searchInput) {
        searchInput.value = query;
    }

    const normalizedQuery = normalize(query);
    let visibleCount = 0;

    cards.forEach((card) => {
        const searchableText = normalize([
            card.querySelector('.book-title')?.textContent || '',
            card.querySelector('.book-author')?.textContent || '',
            card.dataset.category || '',
        ].join(' '));
        const matches = !normalizedQuery || searchableText.includes(normalizedQuery);
        card.hidden = !matches;
        if (matches) {
            visibleCount += 1;
        }
    });

    if (heading && message) {
        heading.textContent = query ? 'Résultats de recherche' : 'Choisissez votre prochaine lecture';
        message.textContent = query
            ? `${visibleCount} ouvrage(s) trouvé(s) pour « ${query} »`
            : 'Une sélection d’auteurs et d’autrices haïtiens à découvrir.';
    }

    if (emptyState) {
        emptyState.hidden = visibleCount > 0;
    }
}
