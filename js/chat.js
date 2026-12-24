const client = window.librarySupabaseClient;
const status = document.querySelector('[data-chat-status]');
const form = document.querySelector('#chat-form');
const input = document.querySelector('#chat-message');
const messageList = document.querySelector('#chat-messages');
const sendButton = document.querySelector('#chat-send');
const signOutButton = document.querySelector('[data-sign-out]');
const renderedMessageIds = new Set();
let currentUser;

const setStatus = (message, isError = false) => {
    status.textContent = message;
    status.classList.toggle('notice-error', isError);
    status.hidden = !message;
};

const formatTime = (date) => new Intl.DateTimeFormat('fr-CA', {
    dateStyle: 'short',
    timeStyle: 'short',
}).format(new Date(date));

const renderMessage = (message) => {
    if (renderedMessageIds.has(message.id)) {
        return;
    }

    renderedMessageIds.add(message.id);
    const item = document.createElement('li');
    item.className = message.sender_id === currentUser.id ? 'chat-message is-mine' : 'chat-message';

    const header = document.createElement('div');
    header.className = 'chat-message-header';
    const author = document.createElement('strong');
    author.textContent = message.sender_id === currentUser.id
        ? 'Vous'
        : message.profiles?.display_name || 'Lecteur';
    const time = document.createElement('time');
    time.dateTime = message.created_at;
    time.textContent = formatTime(message.created_at);
    header.append(author, time);

    const content = document.createElement('p');
    content.textContent = message.content;
    item.append(header, content);
    messageList.append(item);
    messageList.scrollTop = messageList.scrollHeight;
};

const loadMessages = async () => {
    const { data, error } = await client
        .from('chat_messages')
        .select('id, content, created_at, sender_id, profiles(display_name)')
        .order('created_at', { ascending: false })
        .limit(100);

    if (error) {
        setStatus(`Impossible de charger la conversation : ${error.message}`, true);
        return;
    }

    data.reverse().forEach(renderMessage);
    setStatus('');
};

if (!client) {
    setStatus(window.librarySupabaseError || 'Supabase est indisponible.', true);
    form.hidden = true;
} else {
    client.auth.getSession().then(async ({ data, error }) => {
        if (error) {
            setStatus(`Impossible de vérifier la session : ${error.message}`, true);
            return;
        }
        if (!data.session) {
            setStatus('Connectez-vous pour participer au salon de lecture.');
            form.hidden = true;
            return;
        }

        currentUser = data.session.user;
        signOutButton.hidden = false;
        form.hidden = false;
        document.querySelector('.chat-signin-hint').hidden = true;
        await loadMessages();

        client
            .channel('public:chat_messages')
            .on('postgres_changes', {
                event: 'INSERT',
                schema: 'public',
                table: 'chat_messages',
            }, async (payload) => {
                let profile = null;
                if (payload.new.sender_id !== currentUser.id) {
                    const result = await client
                        .from('profiles')
                        .select('display_name')
                        .eq('id', payload.new.sender_id)
                        .maybeSingle();
                    if (result.error) {
                        setStatus(`Impossible de charger le nom du lecteur : ${result.error.message}`, true);
                    }
                    profile = result.data;
                }
                renderMessage({ ...payload.new, profiles: profile });
            })
            .subscribe((channelStatus) => {
                if (channelStatus === 'CHANNEL_ERROR' || channelStatus === 'TIMED_OUT') {
                    setStatus('La connexion temps réel a été interrompue. Actualisez la page pour réessayer.', true);
                }
            });
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const content = input.value.trim();
        if (!content || !currentUser) {
            return;
        }
        if (content.length > 1000) {
            setStatus('Votre message dépasse la limite de 1 000 caractères.', true);
            return;
        }

        sendButton.disabled = true;
        const { error } = await client.from('chat_messages').insert({
            sender_id: currentUser.id,
            content,
        });
        sendButton.disabled = false;

        if (error) {
            setStatus(`Message non envoyé : ${error.message}`, true);
            return;
        }

        input.value = '';
        input.focus();
        setStatus('');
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
