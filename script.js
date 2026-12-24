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
