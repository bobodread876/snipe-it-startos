# Snipe-IT

## Documentation

- [Snipe-IT user’s manual](https://snipe-it.readme.io/docs/overview) — managing assets, people, and checkouts.
- [Snipe-IT administration manual](https://snipe-it.readme.io/docs) — application settings and troubleshooting.

## Getting set up

Start the service and open its web interface from StartOS. Complete the setup wizard and create your administrator account before sharing the address or adding a public domain. StartOS configures the database and application key for you.

Use **Set Primary URL** if asset labels, links, or email should point to a particular StartOS address. Configure outgoing mail in StartOS to send checkout notifications and password resets.

## Back up and restore

Include Snipe-IT when creating a StartOS backup. It includes the database, assignments and checkout history, photos and private attachments, OAuth keys, and the application encryption key. Restore Snipe-IT from that backup to recover them together. Keep the backup password somewhere safe.
