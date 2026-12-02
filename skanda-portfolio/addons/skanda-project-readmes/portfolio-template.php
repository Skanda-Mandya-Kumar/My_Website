<?php
defined('ABSPATH') || exit;

$projects = json_decode(file_get_contents(__DIR__ . '/projects.json'), true) ?: [];
$allowed = wp_kses_allowed_html('post');
foreach (['h1','h2','h3','h4','h5','h6'] as $tag) {
    $allowed[$tag]['id'] = true;
}
foreach ($projects as &$project) {
    $document = __DIR__ . '/readmes/' . $project['id'] . '.html';
    $project['html'] = is_file($document) ? wp_kses(file_get_contents($document), $allowed) : '';
}
unset($project);
ob_start();
require $GLOBALS['skanda_projects_base_template'];
$html = ob_get_clean();
$base = plugin_dir_url(__FILE__);
$assets = '<link rel="stylesheet" href="' . esc_url($base . 'projects.css?ver=1') . '">' .
    '<script type="application/json" id="portfolio-projects-data">' . wp_json_encode($projects, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) . '</script>' .
    '<script defer src="' . esc_url($base . 'projects.js?ver=1') . '"></script>';
$html = preg_replace_callback('~<script defer src="[^"]*/skanda-portfolio/assets/app\.js[^"]*"></script>~',
    static fn($match) => $assets . $match[0], $html, 1);

$head = '<link rel="icon" type="image/svg+xml" href="' . esc_url($base . 'site-icon.svg') . '">' .
    '<link rel="stylesheet" href="' . esc_url($base . 'home.css?ver=1.2') . '">';
$html = str_replace('</head>', $head . '</head>', $html);
$overlays = '<div id="cube-loading"><button id="cube-turn" type="button" aria-label="Rotate the loading cube"><span class="cube-block" aria-hidden="true"></span></button><p role="status">Loading portfolio</p></div>' .
    '<dialog id="keyboard-welcome" aria-labelledby="keyboard-welcome-title"><h2 id="keyboard-welcome-title">Try the keyboard</h2><p>This portfolio has a playable synth. Tap a note or use A–L on your keyboard.</p><form method="dialog" class="keyboard-actions"><button type="button" class="solid" data-try-synth>Try it</button><button class="button" autofocus>Close</button></form></dialog>';
$html = str_replace('</body>', $overlays . '<script id="portfolio-home-script" data-resume="' . esc_url($base . 'Skanda_Mandya_Kumar_Resume.pdf') . '" defer src="' . esc_url($base . 'home.js?ver=1.2') . '"></script></body>', $html);
echo $html;
