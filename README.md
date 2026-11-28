<p align="center">
  <img src="icon.svg" alt="Snipe-IT logo" width="21%">
</p>

# Snipe-IT on StartOS

> This reference covers the StartOS-specific behavior. For everything else, see the upstream guides listed in [Documentation](instructions.md#documentation).

[Snipe-IT](https://github.com/grokability/snipe-it) tracks equipment, who has it, and its checkout history. This package runs the application and its database together so StartOS can back up an asset record and its photo in the same operation.

## Table of Contents

Use these sections to locate a setting, diagnose a startup problem, or check what a backup contains.

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [File Models](#file-models)
- [Dependencies](#dependencies)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Actions](#actions)
- [Tasks](#tasks)
- [Health Checks](#health-checks)
- [Backups and Restore](#backups-and-restore)
- [Limitations and Differences](#limitations-and-differences)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

## Image and Container Runtime

The package uses the upstream images on x86_64 and aarch64. The `database` subcontainer runs `mariadb` with its listener bound to loopback. Once InnoDB is ready, the `web` subcontainer starts the `snipe/snipe-it` image through its upstream entrypoint, which runs database migrations before starting Apache.

## Volume and Data Layout

A single asset spans two volumes. MariaDB holds the asset record and assignment history. Snipe-IT stores the uploaded photo as a file.

| StartOS volume | Location | Contents |
| --- | --- | --- |
| `database` | `/var/lib/mysql` in `database` | MariaDB data files, including assets, users, assignments, and the activity log |
| `uploads` | `/var/lib/snipeit` in `web` | Photos in `data/uploads/`, private files in `data/private_uploads/`, OAuth keys in `keys/`, and application-generated backup files in `dumps/` |
| `main` | `settings.json` at the volume root, accessed by the package | Application encryption key, database passwords, and the selected primary URL |

## File Models

On a fresh install, the package writes `appKey`, `dbPassword`, and `rootPassword` to `main/settings.json`. It reads them on startup and reuses them after a restore. **Set Primary URL** merges the optional `primaryUrl` field into the same file.

Keep the credentials together with the data they protect. Editing a password in this file does not rotate the corresponding MariaDB account. Replacing the application key can make previously encrypted fields unreadable. StartOS supplies these values to the containers through their environment.

## Dependencies

None. MariaDB ships inside the package. Outgoing email uses the server’s SMTP settings when configured.

## Network Access and Interfaces

The `web` interface serves the browser UI and Snipe-IT API over HTTP on internal port 8080. StartOS provides the external address. The package uses its primary URL for generated links and configures the application to use HTTPS when that URL uses HTTPS. MariaDB listens at `127.0.0.1:3306` inside the service.

## Installation and First-Run Flow

StartOS creates the secrets before the first launch. MariaDB initializes its data directory, then Snipe-IT creates its tables. The upstream setup wizard becomes available when those migrations finish. The person completing the wizard creates the first administrator account.

## Actions

**Set Primary URL** is useful when asset labels or email links point to the wrong address. It saves the selected URL in `main/settings.json` and updates the launcher and application configuration. Applying the setting can briefly interrupt service while it restarts. Selecting the same address again is safe. Printed labels containing an old URL retain that address.

## Tasks

None. First-time administrator setup happens in the Snipe-IT web interface.

## Health Checks

The database check runs first. Its result helps distinguish a database startup problem from a web startup problem.

| Check | What it probes | If it stays unready |
| --- | --- | --- |
| MariaDB (`database`) | A local connection and InnoDB initialization, with a two-minute startup grace period | Inspect the database startup logs for recovery or disk-space errors. The web service waits for this check. |
| Web Interface (`web`) | HTTP `/health` on loopback with the primary URL’s Host header, with a ten-minute startup grace period | Look for migration progress or errors in the service logs. If a manual probe returns HTTP 400, use the selected hostname in the Host header. |

## Backups and Restore

StartOS stops the service and copies all three volumes, including MariaDB’s data files. Restoring them together recovers the activity records alongside uploaded files and the keys needed to use the restored data.

A clean restore on a disposable StartOS server recovered an asset photo byte for byte. Both checkouts and the intervening check-in retained their notes and timestamps, the asset still showed its current borrower, and the API token issued before backup still worked.

## Limitations and Differences

The package makes two deployment choices that affect how an administrator configures Snipe-IT.

1. The application connects to its bundled MariaDB instance. The package exposes no external database endpoint or database-selection action.
2. Without system SMTP, Snipe-IT uses Laravel’s in-memory mailer. Checkout notifications and password-reset messages require a working SMTP configuration for delivery.

## Quick Reference for AI Consumers

These identifiers match the package’s volumes, subcontainers, action, and health checks.

```yaml
package_id: snipe-it
image: snipe/snipe-it
architectures: [x86_64, aarch64]
subcontainers: [web, database]
volumes:
  main: null # Package-managed volume, accessed directly by StartOS
  uploads: /var/lib/snipeit
  database: /var/lib/mysql
file_models: [main/settings.json]
startos_managed_env_vars:
  - APP_ENV
  - APP_DEBUG
  - APP_URL
  - APP_KEY
  - APP_TIMEZONE
  - APP_FORCE_TLS
  - APACHE_HTTP_PORT
  - DB_CONNECTION
  - DB_HOST
  - DB_PORT
  - DB_DATABASE
  - DB_USERNAME
  - DB_PASSWORD
  - MARIADB_DATABASE
  - MARIADB_USER
  - MARIADB_PASSWORD
  - MARIADB_ROOT_PASSWORD
  - MAIL_MAILER
  - MAIL_HOST
  - MAIL_PORT
  - MAIL_USERNAME
  - MAIL_PASSWORD
  - MAIL_ENCRYPTION
  - MAIL_FROM_ADDR
  - MAIL_REPLYTO_ADDR
  - MAIL_FROM_NAME
  - MAIL_REPLYTO_NAME
dependencies: []
interfaces:
  web: { type: ui, port: 8080 }
actions: [set-primary-url]
tasks: []
health_checks: [database, web]
```
