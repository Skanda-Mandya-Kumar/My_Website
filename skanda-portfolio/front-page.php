<?php

defined('ABSPATH') || exit;

$assets_url = plugin_dir_url(__FILE__) . 'assets/';
$html = file_get_contents(__DIR__ . '/assets/index.html');
echo strtr($html, [
    'href="style.css"' => 'href="' . esc_url($assets_url . 'style.css?ver=1.0.4') . '"',
    'src="content.js"' => 'src="' . esc_url($assets_url . 'content.js?ver=1.0.4') . '"',
    'src="app.js"' => 'src="' . esc_url($assets_url . 'app.js?ver=1.0.4') . '"',
    'src="portrait-data.js"' => 'src="' . esc_url($assets_url . 'portrait-data.js') . '"',
    'src="portrait.js"' => 'src="' . esc_url($assets_url . 'portrait.js') . '"',
    '<body>' => '<body data-portfolio-assets="' . esc_url($assets_url) . '" data-blog-endpoint="' . esc_url(admin_url('admin-ajax.php')) . '">',
]);
