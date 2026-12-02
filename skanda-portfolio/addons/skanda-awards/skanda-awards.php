<?php
/**
 * Plugin Name: Skanda Portfolio Awards
 * Description: Awards and photo galleries for Skanda Portfolio.
 * Version: 1.0.0
 */
defined('ABSPATH') || exit;

function skanda_awards_data(): array {
    return json_decode(file_get_contents(__DIR__ . '/awards.json'), true) ?: [];
}

add_filter('template_include', static function ($template) {
    if (is_front_page() && basename($template) === 'front-page.php' &&
        basename(dirname($template)) === 'skanda-portfolio') {
        $GLOBALS['skanda_awards_base_template'] = $template;
        return __DIR__ . '/portfolio-template.php';
    }
    return $template;
}, 100);

add_action('admin_init', static function () {
    register_setting('skanda_awards', 'skanda_award_photos', [
        'type' => 'array',
        'sanitize_callback' => static function ($input) {
            $output = [];
            foreach (skanda_awards_data() as [$id]) {
                $ids = array_filter(array_map('absint', explode(',', (string) ($input[$id] ?? ''))), 'wp_attachment_is_image');
                $output[$id] = implode(',', array_slice(array_unique($ids), 0, 12));
            }
            return $output;
        },
    ]);
});

add_action('admin_menu', static function () {
    add_options_page('Portfolio Awards', 'Portfolio Awards', 'manage_options', 'skanda-awards', static function () {
        if (!current_user_can('manage_options')) return;
        $photos = get_option('skanda_award_photos', []);
        echo '<div class="wrap"><h1>Portfolio Awards</h1><p>Upload photos to the Media Library. Paste their attachment IDs below, separated by commas, and save.</p><form method="post" action="options.php"><table class="form-table">';
        settings_fields('skanda_awards');
        foreach (skanda_awards_data() as [$id, $title, $meta]) {
            printf('<tr><th><label for="award-%1$s">%2$s<br><small>%3$s</small></label></th><td><input class="regular-text" id="award-%1$s" name="skanda_award_photos[%1$s]" value="%4$s"></td></tr>',
                esc_attr($id), esc_html($title), esc_html($meta), esc_attr($photos[$id] ?? ''));
        }
        echo '</table>';
        submit_button();
        echo '</form></div>';
    });
});
