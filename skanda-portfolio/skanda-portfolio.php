<?php
/**
 * Plugin Name: Skanda Portfolio
 * Description: Serves the interactive portfolio at the front page.
 * Version: 1.0.4
 */

defined('ABSPATH') || exit;

require_once __DIR__ . '/blog.php';

add_filter('template_include', static function ($template) {
    if (!is_front_page() || is_feed() || is_preview() || is_customize_preview() || is_paged()) {
        return $template;
    }
    return __DIR__ . '/front-page.php';
}, 99);

require_once __DIR__ . '/addons/skanda-awards/skanda-awards.php';
require_once __DIR__ . '/addons/skanda-project-readmes/skanda-project-readmes.php';
