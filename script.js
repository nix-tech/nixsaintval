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
