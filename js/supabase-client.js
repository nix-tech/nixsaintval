(() => {
    const config = window.LIBRAIRIE_SUPABASE_CONFIG;
    const library = window.supabase;

    if (!library || typeof library.createClient !== 'function') {
        window.librarySupabaseError = 'Le client Supabase n’a pas pu être chargé. Vérifiez votre connexion, puis réessayez.';
        return;
    }

    if (
        !config
        || !config.url
        || !config.anonKey
        || config.url.includes('YOUR-PROJECT')
        || config.anonKey.includes('YOUR_SUPABASE')
    ) {
        window.librarySupabaseError = 'Configurez l’URL et la clé publique Supabase dans supabase-config.js.';
        return;
    }

    window.librarySupabaseClient = library.createClient(config.url, config.anonKey, {
        auth: {
            autoRefreshToken: true,
            detectSessionInUrl: true,
            persistSession: true,
        },
    });
})();
