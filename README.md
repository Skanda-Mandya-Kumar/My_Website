# Skanda Mandya Kumar · Portfolio

**[Open the live website](https://skandamandyakumar.com/)** · **[Download the installable WordPress plugin](https://github.com/Skanda-Mandya-Kumar/My_Website/raw/refs/heads/main/dist/skanda-portfolio.zip)**

[![Live homepage screenshot showing Skanda’s portrait, animated kurta avatar, interactive silicon chip, and portfolio navigation](docs/homepage.png)](https://skandamandyakumar.com/)

The screenshot is from the running site. Click it to open the interactive homepage.

## Replicate the website on WordPress

You need a WordPress installation with administrator access, PHP 8.0 or later, and permission to upload plugins.

1. Download [`skanda-portfolio.zip`](https://github.com/Skanda-Mandya-Kumar/My_Website/raw/refs/heads/main/dist/skanda-portfolio.zip). Keep it zipped.
2. Sign in to your WordPress dashboard and go to **Plugins → Add New Plugin → Upload Plugin**.
3. Choose `skanda-portfolio.zip`, click **Install Now**, then click **Activate Plugin**.
4. Open your site's homepage. Check the homepage, Projects, Awards, Certifications, Blog, About, Contact, and résumé link.

The ZIP includes the portfolio source, project READMEs, profile assets and résumé. The GitHub **Code → Download ZIP** archive is useful for editing the source. Use the plugin ZIP linked above for WordPress installation.

If you’re updating an existing installation that has separate **Skanda Portfolio Awards** or **Skanda Portfolio Project READMEs** plugins, deactivate those add-ons before switching to the combined plugin.

## Clone and build from source

```sh
git clone https://github.com/Skanda-Mandya-Kumar/My_Website.git
cd My_Website
./tools/build-wordpress.sh
```

The build script uses the `zip` command and writes `dist/skanda-portfolio.zip`. Upload that file using the same WordPress steps above. The editable plugin source is in `skanda-portfolio/`.

## Enable blog publishing

The public Blog tab works after activation. To enable **Write a post**, generate a publishing password hash and configure it privately on the host as `SKANDA_BLOG_PASSWORD_HASH`. Visitors can read posts without signing in.

From a private terminal with PHP installed:

```sh
stty -echo
php -r 'fwrite(STDERR, "Publishing password: "); echo password_hash(rtrim(fgets(STDIN), "\r\n"), PASSWORD_DEFAULT), PHP_EOL;'
stty echo
```

Set the resulting hash as the host environment variable `SKANDA_BLOG_PASSWORD_HASH`, or add this line to `wp-config.php` before WordPress loads:

```php
define('SKANDA_BLOG_PASSWORD_HASH', 'paste-generated-hash-here');
```

WordPress stores published blog posts, award photo associations, and uploaded photos separately from the plugin. To replicate an existing installation with those records, migrate its database and Media Library together. For a fresh site, you can attach award photos under **Settings → Portfolio Awards**.

## History

Earlier previews and releases are in the [commit history](https://github.com/Skanda-Mandya-Kumar/My_Website/commits/main/). Commits marked **reconstructed** were reassembled from archived and deployed source.
