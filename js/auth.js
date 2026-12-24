const form = document.querySelector('#auth-form');
const status = document.querySelector('[data-auth-status]');
const displayNameField = document.querySelector('#display-name-field');
const displayNameInput = document.querySelector('#display-name');
const submitButton = document.querySelector('#auth-submit');
const submitCaption = document.querySelector('[data-submit-caption]');
const modeButton = document.querySelector('[data-auth-mode]');
const passwordInput = document.querySelector('#password');
const client = window.librarySupabaseClient;
let mode = 'signin';

const setStatus = (message, isError = false) => {
    status.textContent = message;
    status.classList.toggle('notice-error', isError);
    status.hidden = !message;
};

const setSubmitting = (isSubmitting, label) => {
    submitButton.disabled = isSubmitting;
    submitButton.classList.toggle('is-loading', isSubmitting);
    submitButton.setAttribute('aria-busy', String(isSubmitting));
    submitButton.querySelector('[data-submit-label]').textContent = label;
    submitCaption.textContent = isSubmitting
        ? mode === 'signup' ? 'Création sécurisée en cours' : 'Vérification de vos identifiants'
        : mode === 'signup' ? 'Créer mon espace lecteur' : 'Accéder à mon espace lecteur';
};

const redirectSignedInUser = async (user) => {
    const profile = await client
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();

    if (profile.error) {
        setStatus(`Connexion réussie, mais impossible de vérifier le profil : ${profile.error.message}`, true);
        setSubmitting(false, mode === 'signup' ? 'Créer mon compte' : 'Se connecter');
        return;
    }

    window.location.replace(profile.data?.role === 'admin' ? '/admin.html' : '/chat.html');
};

if (!client) {
    setStatus(window.librarySupabaseError || 'Supabase est indisponible.', true);
    submitButton.disabled = true;
    modeButton.disabled = true;
} else {
    client.auth.getSession().then(async ({ data, error }) => {
        if (error) {
            setStatus(`Impossible de vérifier la session : ${error.message}`, true);
            setSubmitting(false, 'Se connecter');
            return;
        }
        if (data.session) {
            setSubmitting(true, 'Vérification du compte…');
            await redirectSignedInUser(data.session.user);
        } else {
            setSubmitting(false, 'Se connecter');
        }
    });

    modeButton.addEventListener('click', () => {
        mode = mode === 'signin' ? 'signup' : 'signin';
        const signingUp = mode === 'signup';
        displayNameField.hidden = !signingUp;
        displayNameInput.required = signingUp;
        setSubmitting(false, signingUp ? 'Créer mon compte' : 'Se connecter');
        modeButton.textContent = signingUp ? 'J’ai déjà un compte' : 'Créer un compte';
        passwordInput.autocomplete = signingUp ? 'new-password' : 'current-password';
        setStatus('');
    });

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const actionLabel = mode === 'signup' ? 'Créer mon compte' : 'Se connecter';
        setSubmitting(true, mode === 'signup' ? 'Inscription en cours…' : 'Connexion en cours…');
        setStatus(mode === 'signup' ? 'Création du compte…' : 'Connexion…');

        const email = form.elements.email.value.trim();
        const password = passwordInput.value;
        const result = mode === 'signup'
            ? await client.auth.signUp({
                email,
                password,
                options: {
                    data: { display_name: displayNameInput.value.trim() },
                    emailRedirectTo: new URL(
                        window.location.pathname.endsWith('.html') ? '/connexion.html' : '/connexion',
                        window.location.origin,
                    ).href,
                },
            })
            : await client.auth.signInWithPassword({ email, password });

        if (result.error) {
            setStatus(result.error.message, true);
            setSubmitting(false, actionLabel);
            return;
        }

        if (mode === 'signup' && !result.data.session) {
            setStatus('Compte créé. Consultez votre courriel pour confirmer votre adresse avant de vous connecter.');
            setSubmitting(false, actionLabel);
            return;
        }

        await redirectSignedInUser(result.data.user);
    });
}
