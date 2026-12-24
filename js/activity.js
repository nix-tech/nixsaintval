(() => {
    const client = window.librarySupabaseClient;
    if (!client) {
        return;
    }

    const pathname = window.location.pathname.replace(/\.html$/, '');
    const pages = new Set(['/', '/rayons', '/apropos', '/connexion', '/chat', '/admin']);
    const page = pages.has(pathname) ? pathname : '/';

    const record = (eventType) => {
        client
            .from('site_events')
            .insert({ event_type: eventType, page })
            .then(({ error }) => {
                if (error) {
                    console.error('Impossible d’enregistrer cette activité du site.', error);
                }
            });
    };

    record('page_view');

    if (page === '/rayons' && new URLSearchParams(window.location.search).get('q')?.trim()) {
        record('search');
    }
})();
