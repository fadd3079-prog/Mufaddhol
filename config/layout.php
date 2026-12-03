<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

const LINK_WEB = 'https://faddgraphics.my.id';
const LINK_INSTAGRAM = 'https://www.instagram.com/fadd.graphics';
const LINK_TIKTOK = 'https://www.tiktok.com/@fadd.graphics';
const LINK_GITHUB = 'https://github.com/fadd3079-prog';

function page_start(string $title, string $bodyClass = ''): void
{
    ?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#1b1938">
  <title><?= e($title) ?></title>
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="assets/fonts/AdwaitaSans-Variable.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="assets/css/tokens.css">
  <link rel="stylesheet" href="assets/css/main.css">
  <style>@media (prefers-reduced-motion: no-preference){@view-transition{navigation:auto}}</style>
</head>
<body class="<?= e($bodyClass) ?>">
<a class="skip-link" href="#main">Skip to content</a>
<?php
}

function render_nav(string $active, bool $dark): void
{
    $links = [
        'home' => ['Home', 'index.php'],
        'portfolio' => ['Portfolio', 'portfolio.php'],
        'contact' => ['Contact', 'index.php#contact'],
        'admin' => ['Admin', 'admin/index.php'],
    ];
    ?>
<header class="site-nav <?= $dark ? 'site-nav--dark' : 'site-nav--light' ?>" data-nav>
  <div class="site-nav__inner">
    <a class="site-nav__brand" href="index.php">Mufaddhol</a>
    <button type="button" class="site-nav__toggle" aria-expanded="false" aria-controls="site-menu" aria-label="Menu"><span></span></button>
    <nav id="site-menu" class="site-nav__menu" aria-label="Main">
<?php foreach ($links as $key => [$label, $href]): ?>
      <a class="site-nav__link<?= $key === 'admin' ? ' is-quiet' : '' ?>" href="<?= e($href) ?>"<?= $key === $active ? ' aria-current="page"' : '' ?>><?= e($label) ?></a>
<?php endforeach; ?>
    </nav>
  </div>
</header>
<?php
}

function render_contact_band(bool $withId): void
{
    $primaryHref = CONTACT_EMAIL !== '' ? 'mailto:' . CONTACT_EMAIL : LINK_INSTAGRAM;
    $primaryLabel = CONTACT_EMAIL !== '' ? CONTACT_EMAIL : 'Instagram @fadd.graphics';
    $channels = [];
    if (CONTACT_EMAIL !== '') {
        $channels[] = ['Instagram @fadd.graphics', LINK_INSTAGRAM];
    }
    $channels[] = ['TikTok @fadd.graphics', LINK_TIKTOK];
    $channels[] = ['faddgraphics.my.id', LINK_WEB];
    $channels[] = ['github.com/fadd3079-prog', LINK_GITHUB];
    ?>
<section class="band"<?= $withId ? ' id="contact"' : '' ?> aria-labelledby="contact-title">
  <div class="container band__inner">
    <div class="band__lead">
      <img class="band__logo" src="assets/favicon.svg" alt="" width="44" height="44">
      <h2 id="contact-title" class="band__title">Contact</h2>
    </div>
    <div class="band__channels">
      <a class="btn btn--on-teal band__cta" href="<?= e($primaryHref) ?>"<?= CONTACT_EMAIL === '' ? ' target="_blank" rel="noopener noreferrer"' : '' ?>><?= e($primaryLabel) ?><span class="btn__arrow" aria-hidden="true">&nearr;</span></a>
      <ul class="band__links">
<?php foreach ($channels as [$label, $href]): ?>
        <li><a href="<?= e($href) ?>" target="_blank" rel="noopener noreferrer"><span><?= e($label) ?></span><span class="band__arrow" aria-hidden="true">&nearr;</span></a></li>
<?php endforeach; ?>
      </ul>
    </div>
  </div>
</section>
<?php
}

function render_footer(): void
{
    ?>
<footer class="site-footer">
  <div class="container">
    <div class="site-footer__top">
      <a class="site-footer__brand" href="index.php"><img src="assets/favicon.svg" alt="" width="28" height="28">Mufaddhol</a>
      <ul class="site-footer__links">
        <li><a href="<?= e(LINK_WEB) ?>" target="_blank" rel="noopener noreferrer">faddgraphics.my.id</a></li>
        <li><a href="<?= e(LINK_INSTAGRAM) ?>" target="_blank" rel="noopener noreferrer">@fadd.graphics</a></li>
        <li><a href="<?= e(LINK_GITHUB) ?>" target="_blank" rel="noopener noreferrer">github.com/fadd3079-prog</a></li>
      </ul>
    </div>
    <div class="site-footer__bottom">
      <p>&copy; 2026 Mufaddhol &middot; Fadd Studio</p>
      <a class="site-footer__top-link" href="#main">Back to top <span aria-hidden="true">&uarr;</span></a>
    </div>
  </div>
</footer>
<?php
}

function render_modals(): void
{
    ?>
<dialog id="detail-modal" class="modal" aria-labelledby="modal-title">
  <div class="modal__bar">
    <button type="button" class="modal__close" data-close aria-label="Close">
      <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4 4l12 12M16 4 4 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
    </button>
  </div>
  <div class="modal__body" id="modal-body">
    <p class="modal__status" id="modal-status" role="status">Loading</p>
  </div>
</dialog>
<dialog id="lightbox" class="lightbox" aria-label="Image zoom">
  <button type="button" class="lightbox__close" data-close aria-label="Close zoom">
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><path d="M4 4l12 12M16 4 4 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
  </button>
  <img id="lightbox-img" alt="">
</dialog>
<?php
}

function page_end(): void
{
    ?>
<script src="assets/js/portfolio-engine.js" defer></script>
</body>
</html>
<?php
}
