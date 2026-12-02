<?php
defined('ABSPATH') || exit;

add_action('init', static function () {
    register_post_type('skanda_blog_entry', [
        'label' => 'Portfolio Blog', 'public' => false, 'show_ui' => true,
        'supports' => ['title', 'editor'],
    ]);
});

function skanda_blog_item(WP_Post $post): array {
    return [
        'id' => (string) $post->ID, 'category' => 'blog', 'title' => $post->post_title,
        'meta' => get_the_date('M j, Y', $post),
        'summary' => wp_html_excerpt(wp_strip_all_tags($post->post_content), 180, '…'),
        'body' => $post->post_content,
    ];
}

function skanda_blog_list(): void {
    nocache_headers();
    $posts = get_posts([
        'post_type' => 'skanda_blog_entry', 'post_status' => 'publish', 'numberposts' => -1,
    ]);
    wp_send_json_success(array_map('skanda_blog_item', $posts));
}

function skanda_blog_publish(): void {
    nocache_headers();
    if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
        wp_send_json_error('Use POST to publish.', 405);
    }

    $secret = defined('SKANDA_BLOG_PASSWORD_HASH') ? SKANDA_BLOG_PASSWORD_HASH : getenv('SKANDA_BLOG_PASSWORD_HASH');
    if (!is_string($secret) || $secret === '') {
        wp_send_json_error('Publishing is disabled until a password hash is configured.', 503);
    }

    $title = isset($_POST['title']) && is_string($_POST['title'])
        ? sanitize_text_field(wp_unslash($_POST['title'])) : '';
    $body = isset($_POST['body']) && is_string($_POST['body'])
        ? sanitize_textarea_field(wp_unslash($_POST['body'])) : '';
    $password = isset($_POST['password']) && is_string($_POST['password'])
        ? wp_unslash($_POST['password']) : '';
    if ($title === '' || $body === '' || strlen($title) > 720 || strlen($body) > 120000) {
        wp_send_json_error('Enter a title and post within the form limits.', 400);
    }
    $key = 'skanda_blog_attempt_' . hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', wp_salt('auth'));
    $attempts = (int) get_transient($key);
    if ($attempts >= 5) {
        wp_send_json_error('Too many attempts. Try again in 15 minutes.', 429);
    }
    set_transient($key, $attempts + 1, 15 * MINUTE_IN_SECONDS);
    if (strlen($password) > 256 || !password_verify($password, $secret)) {
        wp_send_json_error('Incorrect publishing password.', 403);
    }
    delete_transient($key);

    $id = wp_insert_post(wp_slash([
        'post_type' => 'skanda_blog_entry', 'post_status' => 'publish',
        'post_title' => $title, 'post_content' => $body,
    ]), true);
    if (is_wp_error($id) || !$id) {
        wp_send_json_error('The post could not be saved.', 500);
    }
    wp_send_json_success(skanda_blog_item(get_post($id)), 201);
}

foreach (['wp_ajax_', 'wp_ajax_nopriv_'] as $prefix) {
    add_action($prefix . 'skanda_blog_list', 'skanda_blog_list');
    add_action($prefix . 'skanda_blog_publish', 'skanda_blog_publish');
}
