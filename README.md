# Skanda Mandya Kumar · Portfolio

Source for [skandamandyakumar.com](https://skandamandyakumar.com/). The latest commit combines the homepage, interactive kurta avatar, rotatable chip, keyboard, résumé, project READMEs, awards, certifications, About, Contact, and public blog into one WordPress plugin.

## Install on a fresh WordPress site

1. Download [skanda-portfolio.zip](dist/skanda-portfolio.zip).
2. In WordPress, go to **Plugins → Add New Plugin → Upload Plugin**. Upload the ZIP, then install and activate **Skanda Portfolio**.
3. Open the homepage. The plugin uses your site's front-page URL and includes the Projects and Awards modules.

Use WordPress with PHP 8.0 or later. If installing on a site that already runs the separate **Skanda Portfolio Awards** or **Skanda Portfolio Project READMEs** plugins, deactivate those separate add-ons before activating this combined package. On a new site there is only one plugin to install.

## Enable blog publishing

Public blog reading works immediately. To enable the password-protected **Write a post** form, generate a hash with PHP's `password_hash` locally and set the resulting hash as `SKANDA_BLOG_PASSWORD_HASH` in your host's environment or as a constant in `wp-config.php`. The value must be a password hash, not the raw password.

Run this in a private terminal to generate the hash without putting the password in shell history:

```sh
stty -echo
php -r 'fwrite(STDERR, "Publishing password: "); echo password_hash(rtrim(fgets(STDIN), "\r\n"), PASSWORD_DEFAULT), PHP_EOL;'
stty echo
```

To use `wp-config.php`, add the following before WordPress loads, substituting your hash:

```php
define('SKANDA_BLOG_PASSWORD_HASH', 'paste-generated-hash-here');
```

WordPress stores blog posts and award photo attachments in its database and media library. Copy those separately when migrating from an existing installation. Award photo IDs can be managed under **Settings → Portfolio Awards**.

## Build and history

Run `./tools/build-wordpress.sh` to regenerate the importable ZIP. The source lives in `skanda-portfolio/`. Earlier static previews and plugin releases are available in Git history. Commits marked **reconstructed** were reassembled from the archived site and deployed frontend; WordPress credentials and publishing secrets are excluded.
