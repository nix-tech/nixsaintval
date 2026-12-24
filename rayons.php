<?php include 'header.php'; ?>

<?php
$books = [
    ['category' => 'romans', 'title' => 'Le sang et la mer', 'author' => 'Gary Victor', 'cover' => 'https://covers.openlibrary.org/b/id/13642683-M.jpg?default=false', 'popular' => true],
    ['category' => 'romans', 'title' => 'Compère Général Soleil', 'author' => 'Jacques Stéphen Alexis', 'cover' => 'https://covers.openlibrary.org/b/id/2136373-M.jpg?default=false', 'popular' => true],
    ['category' => 'romans', 'title' => 'Bain de lune', 'author' => 'Yanick Lahens', 'cover' => 'https://covers.openlibrary.org/b/id/12616041-M.jpg?default=false', 'popular' => false],
    ['category' => 'romans', 'title' => "L'énigme du retour", 'author' => 'Dany Laferrière', 'cover' => 'https://covers.openlibrary.org/b/id/12830695-M.jpg?default=false', 'popular' => false],
];

$query = trim((string) ($_GET['q'] ?? ''));
$filteredBooks = array_values(array_filter($books, function ($book) use ($query) {
    if ($query === '') {
        return true;
    }
    return stripos($book['title'] . ' ' . $book['author'] . ' ' . $book['category'], $query) !== false;
}));
?>

<section class="page-banner">
    <p class="eyebrow">À chacun son histoire</p>
    <h1>Explorez nos <span>rayons.</span></h1>
    <p>Deux univers pour découvrir des histoires, des idées et de nouvelles aventures.</p>
</section>

<section class="rayons section-wrap page-rayons">
    <div class="section-heading">
        <div>
            <p class="eyebrow">Nos univers</p>
            <h2><?php echo $query === '' ? 'Choisissez votre prochaine lecture' : 'Résultats de recherche'; ?></h2>
        </div>
        <p><?php echo $query === '' ? "Une sélection d'auteurs et d'autrices haïtiens à découvrir." : htmlspecialchars($filteredBooks ? count($filteredBooks) . ' ouvrage(s) trouvé(s) pour « ' . $query . ' »' : 'Aucun ouvrage trouvé pour « ' . $query . ' »', ENT_QUOTES, 'UTF-8'); ?></p>
    </div>
    <?php if ($filteredBooks): ?>
    <div class="book-grid">
        <?php foreach ($filteredBooks as $book): ?>
        <article class="book-card" id="<?php echo htmlspecialchars($book['category'], ENT_QUOTES, 'UTF-8'); ?>" tabindex="0">
            <div class="book-cover-wrap image-skeleton">
                <img
                    class="book-cover"
                    src="<?php echo htmlspecialchars($book['cover'], ENT_QUOTES, 'UTF-8'); ?>"
                    alt="Couverture de <?php echo htmlspecialchars($book['title'], ENT_QUOTES, 'UTF-8'); ?>"
                    loading="lazy"
                    decoding="async"
                >
                <?php if ($book['popular']): ?><span class="popularity-badge">Populaire</span><?php endif; ?>
            </div>
            <div class="book-info">
                <h3 class="book-title"><?php echo htmlspecialchars($book['title'], ENT_QUOTES, 'UTF-8'); ?></h3>
                <p class="book-author"><?php echo htmlspecialchars($book['author'], ENT_QUOTES, 'UTF-8'); ?></p>
            </div>
        </article>
        <?php endforeach; ?>
    </div>
    <?php else: ?>
    <div class="empty-state">
        <h3>Aucune lecture trouvée</h3>
        <p>Essayez le nom d’un auteur, d’un titre ou recherchez « roman ».</p>
        <a class="button button-primary" href="rayons.php">Voir toutes les lectures</a>
    </div>
    <?php endif; ?>
</section>

<?php include 'footer.php'; ?>
