<?php
/**
 * Plugin Name: Post Interaction Tracker
 * Description: Tracks helpful/unhelpful feedback on posts and shows dashboard stats.
 * Version: 1.0
 * Author: Satyarth Singh
 */

if (!defined('ABSPATH')) exit;

// 1. Add dashboard widget
add_action('wp_dashboard_setup', 'pit_add_dashboard_widget');

function pit_add_dashboard_widget() {
    wp_add_dashboard_widget(
        'pit_dashboard_widget',
        'Post Feedback Overview',
        'pit_render_dashboard_widget'
    );
}

// 2. Render widget content
function pit_render_dashboard_widget() {
    global $wpdb;

    $yes = $wpdb->get_var("
        SELECT COUNT(*) FROM $wpdb->postmeta 
        WHERE meta_key = 'post_feedback' AND meta_value = 'yes'
    ");

    $no = $wpdb->get_var("
        SELECT COUNT(*) FROM $wpdb->postmeta 
        WHERE meta_key = 'post_feedback' AND meta_value = 'no'
    ");

    $total_posts = wp_count_posts()->publish;
    $responded = $yes + $no;
    $no_response = $total_posts - $responded;

    echo "<p><strong>Helpful:</strong> {$yes}</p>";
    echo "<p><strong>Not Helpful:</strong> {$no}</p>";
    echo "<p><strong>No Response:</strong> {$no_response}</p>";
}
add_action('rest_api_init', function () {
    register_rest_route('post-feedback/v1', '/submit', [
        'methods'  => 'POST',
        'callback' => 'pit_handle_feedback',
        'permission_callback' => '__return_true'
    ]);
});

function pit_handle_feedback($request) {
    $post_id = intval($request['post_id']);
    $response = sanitize_text_field($request['response']);

    if (!$post_id || !in_array($response, ['yes', 'no'])) {
        return new WP_Error('invalid_data', 'Invalid feedback data', ['status' => 400]);
    }

    update_post_meta($post_id, 'post_feedback', $response);

    return [
        'status' => 'success',
        'post_id' => $post_id,
        'feedback' => $response
    ];
}
