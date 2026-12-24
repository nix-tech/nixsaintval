const client = window.librarySupabaseClient;
const status = document.querySelector('[data-admin-status]');
const dashboard = document.querySelector('[data-admin-dashboard]');
const signOutButton = document.querySelector('[data-sign-out]');
const loginLink = document.querySelector('[data-admin-login]');
const pageNames = {
    '/': 'Accueil',
    '/rayons': 'Nos rayons',
    '/apropos': 'À propos',
    '/connexion': 'Connexion',
    '/chat': 'Salon lecture',
    '/admin': 'Administration',
};

const setStatus = (message, isError = false) => {
    status.textContent = message;
    status.classList.toggle('notice-error', isError);
    status.hidden = !message;
};

const setCount = (selector, count) => {
    document.querySelector(selector).textContent = count.toLocaleString('fr-CA');
};

const showEvents = (events) => {
    const tableBody = document.querySelector('[data-recent-events]');
    tableBody.replaceChildren();
    document.querySelector('[data-recent-count]').textContent = `${events.length} ${events.length === 1 ? 'entrée' : 'entrées'}`;

    if (events.length === 0) {
        const row = document.createElement('tr');
        const empty = document.createElement('td');
        empty.colSpan = 3;
        empty.className = 'activity-empty';
        empty.textContent = 'Aucune activité enregistrée pour le moment.';
        row.append(empty);
        tableBody.append(row);
        return;
    }

    events.forEach((event) => {
        const row = document.createElement('tr');
        const typeCell = document.createElement('td');
        const typeBadge = document.createElement('span');
        typeBadge.className = `activity-badge ${event.event_type === 'search' ? 'is-search' : 'is-visit'}`;
        typeBadge.textContent = event.event_type === 'search' ? 'Recherche' : 'Visite';
        typeCell.append(typeBadge);

        const pageCell = document.createElement('td');
        pageCell.textContent = pageNames[event.page] || event.page;

        const dateCell = document.createElement('td');
        dateCell.className = 'activity-date';
        dateCell.textContent = new Intl.DateTimeFormat('fr-CA', {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(new Date(event.created_at));
        row.append(typeCell, pageCell, dateCell);
        tableBody.append(row);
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
    client.auth.getSession().then(async ({ data, error }) => {
        if (error) {
            setStatus(`Impossible de vérifier la session : ${error.message}`, true);
            return;
        }
        if (!data.session) {
            setStatus('Connectez-vous avec un compte administrateur pour consulter ce tableau de bord.');
            loginLink.hidden = false;
            return;
        }

        signOutButton.hidden = false;
        const profile = await client
            .from('profiles')
            .select('role')
            .eq('id', data.session.user.id)
            .maybeSingle();

        if (profile.error) {
            setStatus(`Impossible de vérifier les droits du compte : ${profile.error.message}`, true);
            return;
        }
        if (profile.data?.role !== 'admin') {
            setStatus('Ce compte n’a pas les droits administrateur.', true);
            return;
        }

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
