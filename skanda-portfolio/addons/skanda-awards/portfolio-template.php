<?php
defined('ABSPATH') || exit;

$photo_ids = get_option('skanda_award_photos', []);
$awards = [];
foreach (skanda_awards_data() as $entry) {
    [$id, $title, $meta, $summary] = $entry;
    $photos = [];
    foreach (explode(',', $photo_ids[$id] ?? '') as $attachment) {
        $attachment = absint($attachment);
        $full = wp_get_attachment_image_url($attachment, 'full');
        $preview = wp_get_attachment_image_url($attachment, 'large');
        if ($full && $preview) {
            $photos[] = [
                'full' => $full, 'preview' => $preview,
                'alt' => get_post_meta($attachment, '_wp_attachment_image_alt', true),
            ];
        }
    }
    $awards[] = [
        'id' => $id, 'category' => 'awards', 'title' => $title, 'meta' => $meta,
        'summary' => $summary, 'url' => $entry[4] ?? '', 'photos' => $photos,
    ];
}
ob_start();
require $GLOBALS['skanda_awards_base_template'];
$html = ob_get_clean();
$base = plugin_dir_url(__FILE__);
$assets = '<link rel="stylesheet" href="' . esc_url($base . 'awards.css?ver=1') . '">' .
    '<script type="application/json" id="portfolio-awards-data">' . wp_json_encode($awards, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) . '</script>' .
    '<script defer src="' . esc_url($base . 'awards.js?ver=1') . '"></script>';
echo preg_replace_callback('~<script defer src="[^"]*/skanda-portfolio/assets/app\.js[^"]*"></script>~',
    static fn($match) => $assets . $match[0], $html, 1);
