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
    '<link rel="stylesheet" href="' . esc_url($base . 'home.css?ver=1.8') . '">';
$html = str_replace('</head>', $head . '</head>', $html);
$overlays = '<div id="cube-loading"><button id="cube-turn" type="button" aria-label="Rotate the loading cube"><span class="cube-block" aria-hidden="true"></span></button><p role="status">Loading portfolio</p></div>' .
    '<div id="keyboard-hint" role="status" hidden>Play the synth with A–L</div>' .
    '<dialog id="keyboard-welcome" aria-labelledby="keyboard-welcome-title"><h2 id="keyboard-welcome-title">Keyboard</h2><form method="dialog" class="keyboard-actions"><button class="button" autofocus>Close</button></form></dialog>';
$html = str_replace('</body>', $overlays . '<script id="portfolio-home-script" data-resume="' . esc_url($base . 'Skanda_Mandya_Kumar_Resume.pdf') . '" defer src="' . esc_url($base . 'home.js?ver=1.8') . '"></script></body>', $html);
$lab = str_replace('%ASSET%', esc_url($base), file_get_contents(__DIR__ . '/hero-lab.html'));
$html = preg_replace_callback('~<figure class="silicon">.*?</figure>~s',
    static fn() => $lab, $html, 1);
$html = preg_replace('~<script defer src="[^"]*/skanda-portfolio/assets/portrait(?:-data)?\.js[^"]*"></script>~', '', $html);
$html = str_replace('</head>', '<link rel="stylesheet" href="' . esc_url($base . 'hero-lab.css?ver=1.9') . '">' . '</head>', $html);
$html = str_replace('</body>', '<script defer src="' . esc_url($base . 'hero-lab.js?ver=1.6') . '"></script><script id="avatar-model-script" defer src="' . esc_url($base . 'kurta-avatar.js?ver=1.9') . '"></script></body>', $html);
echo $html;
