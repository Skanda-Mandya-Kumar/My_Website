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
echo preg_replace_callback('~<script defer src="[^"]*/skanda-portfolio/assets/app\.js[^"]*"></script>~',
    static fn($match) => $assets . $match[0], $html, 1);
