<?php include 'header.php'; ?>

<section class="hero" id="accueil">
    <div class="hero-copy">
        <p class="eyebrow">Le plaisir des pages, tout simplement</p>
        <h1>Chaque livre ouvre<br>une <span>nouvelle aventure.</span></h1>
        <p class="hero-description">
            Bienvenue dans votre librairie de quartier : un espace chaleureux
            pour lire, découvrir et trouver votre prochaine histoire préférée.
        </p>
        <a class="button button-primary" href="#rayons">Explorer nos rayons <span aria-hidden="true">&rarr;</span></a>
    </div>
    <div class="hero-art image-skeleton">
        <img
            class="book-pile"
            src="https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&amp;fit=crop&amp;w=900&amp;q=85"
            alt="Une pile de livres aux couvertures colorées"
            fetchpriority="high"
        >
    </div>
</section>

<section class="rayons section-wrap" id="rayons">
    <div class="section-heading">
        <h2>Nos rayons</h2>
        <p>Romans et bandes dessinées : trouvez votre prochaine lecture.</p>
    </div>
    <div class="rayon-list">
        <a class="rayon-row" href="rayons.php#romans">
            <span class="rayon-number">01</span>
            <span class="rayon-details">
                <span class="rayon-title">Romans</span>
                <span class="rayon-description">Littérature, récits, polars et aventures.</span>
            </span>
            <span class="rayon-action">Découvrir <span aria-hidden="true">&rarr;</span></span>
        </a>
        <a class="rayon-row" href="rayons.php#bandes-dessinees">
            <span class="rayon-number">02</span>
            <span class="rayon-details">
                <span class="rayon-title">Bandes dessinées</span>
                <span class="rayon-description">Des histoires en images, à lire et à partager.</span>
            </span>
            <span class="rayon-action">Découvrir <span aria-hidden="true">&rarr;</span></span>
        </a>
    </div>
</section>

<section class="presentation" id="presentation">
    <div class="presentation-inner">
        <p class="eyebrow">Notre petite histoire</p>
        <h2>Une librairie, mille façons de s'évader.</h2>
        <p>
            La Petite Librairie est un lieu de rencontre pour les amoureux des livres.
            Prenez le temps de flâner, de feuilleter et de laisser votre curiosité
            vous guider vers votre prochaine lecture.
        </p>
    </div>
</section>

<?php include 'footer.php'; ?>
