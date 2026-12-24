<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#f7f1e7">
    <meta name="description" content="La Petite Librairie : romans, bandes dessinées et histoires à découvrir.">
    <meta property="og:title" content="La Petite Librairie">
    <meta property="og:description" content="Romans et bandes dessinées : trouvez votre prochaine lecture.">
    <meta property="og:type" content="website">
    <title>La Petite Librairie</title>
    <link rel="stylesheet" href="style.css">
    <script src="script.js" defer></script>
</head>
<body>
    <a class="skip-link" href="#contenu">Aller au contenu</a>
    <header class="site-header">
        <a class="brand" href="index.php" aria-label="La Petite Librairie, accueil">
            <span class="brand-mark" aria-hidden="true">L</span>
            <span>La Petite Librairie</span>
        </a>
        <nav class="site-nav" aria-label="Navigation principale">
            <?php $page = basename($_SERVER['PHP_SELF']); ?>
            <a href="index.php" <?php echo $page === 'index.php' ? 'aria-current="page"' : ''; ?>>Accueil</a>
            <a href="rayons.php" <?php echo $page === 'rayons.php' ? 'aria-current="page"' : ''; ?>>Nos rayons</a>
            <a href="apropos.php" <?php echo $page === 'apropos.php' ? 'aria-current="page"' : ''; ?>>À propos</a>
        </nav>
        <form class="search-bar" role="search" action="rayons.php" method="get">
            <label class="sr-only" for="recherche">Rechercher un livre</label>
            <input id="recherche" type="search" name="q" placeholder="Rechercher un livre" value="<?php echo htmlspecialchars($_GET['q'] ?? '', ENT_QUOTES, 'UTF-8'); ?>">
            <button type="submit" aria-label="Lancer la recherche">
                <span aria-hidden="true">&#9906;</span>
            </button>
        </form>
    </header>
    <main id="contenu">
