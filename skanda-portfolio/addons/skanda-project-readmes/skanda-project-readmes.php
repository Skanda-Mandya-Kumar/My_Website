<?php
/**
 * Plugin Name: Skanda Portfolio Project READMEs
 * Description: Adds repository documentation to the existing Projects tab.
 * Version: 1.3.0
 */
defined('ABSPATH') || exit;

add_filter('template_include', static function ($template) {
    $folder = basename(dirname($template));
    if (is_front_page() && in_array($folder, ['skanda-portfolio', 'skanda-awards'], true)) {
        $GLOBALS['skanda_projects_base_template'] = $template;
        return __DIR__ . '/portfolio-template.php';
    }
    return $template;
}, 110);
