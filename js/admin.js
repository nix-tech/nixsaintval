const client = window.librarySupabaseClient;
const status = document.querySelector('[data-admin-status]');
const dashboard = document.querySelector('[data-admin-dashboard]');
const signOutButton = document.querySelector('[data-sign-out]');

const setStatus = (message, isError = false) => {
    status.textContent = message;
    status.classList.toggle('notice-error', isError);
    status.hidden = !message;
};

const setCount = (selector, count) => {
    document.querySelector(selector).textContent = count.toLocaleString('fr-CA');
};

const showEvents = (events) => {
    const list = document.querySelector('[data-recent-events]');
    list.replaceChildren();

    if (events.length === 0) {
        const empty = document.createElement('li');
        empty.textContent = 'Aucune activité enregistrée pour le moment.';
        list.append(empty);
        return;
    }

    events.forEach((event) => {
        const item = document.createElement('li');
        const title = document.createElement('strong');
        title.textContent = event.event_type === 'search' ? 'Recherche' : 'Visite';
        const detail = document.createElement('span');
        detail.textContent = `${event.page} · ${new Intl.DateTimeFormat('fr-CA', {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(new Date(event.created_at))}`;
        item.append(title, detail);
        list.append(item);
    });
};

const loadDashboard = async () => {
    const [profiles, visits, searches, messages, events] = await Promise.all([
        client.from('profiles').select('*', { count: 'exact', head: true }),
        client.from('site_events').select('*', { count: 'exact', head: true }).eq('event_type', 'page_view'),
        client.from('site_events').select('*', { count: 'exact', head: true }).eq('event_type', 'search'),
        client.from('chat_messages').select('*', { count: 'exact', head: true }),
        client.from('site_events').select('event_type, page, created_at').order('created_at', { ascending: false }).limit(12),
    ]);

    for (const result of [profiles, visits, searches, messages, events]) {
        if (result.error) {
            setStatus(`Impossible de charger les activités : ${result.error.message}`, true);
            return;
        }
    }

    setCount('[data-count-users]', profiles.count || 0);
    setCount('[data-count-visits]', visits.count || 0);
    setCount('[data-count-searches]', searches.count || 0);
    setCount('[data-count-messages]', messages.count || 0);
    showEvents(events.data);
    dashboard.hidden = false;
    setStatus('');
};

if (!client) {
    setStatus(window.librarySupabaseError || 'Supabase est indisponible.', true);
} else {
    client.auth.getUser().then(async ({ data, error }) => {
        if (error) {
            setStatus(`Impossible de vérifier la session : ${error.message}`, true);
            return;
        }
        if (!data.user) {
            setStatus('Connectez-vous avec un compte administrateur pour consulter ce tableau de bord.');
            return;
        }

        const profile = await client
            .from('profiles')
            .select('role')
            .eq('id', data.user.id)
            .maybeSingle();

        if (profile.error) {
            setStatus(`Impossible de vérifier les droits du compte : ${profile.error.message}`, true);
            return;
        }
        if (profile.data?.role !== 'admin') {
            setStatus('Ce compte n’a pas les droits administrateur.', true);
            return;
        }

        signOutButton.hidden = false;
        await loadDashboard();
    });

    signOutButton.addEventListener('click', async () => {
        signOutButton.disabled = true;
        const { error } = await client.auth.signOut();
        if (error) {
            setStatus(`Impossible de fermer la session : ${error.message}`, true);
            signOutButton.disabled = false;
            return;
        }
        window.location.assign('/connexion.html');
    });
}
