# Updating Snipe-IT

Check the stable release in grokability/snipe-it and its production Compose file for the corresponding MariaDB version. Check both images for linux/amd64 and linux/arm64 and pin their index digests in the manifest. Review database upgrade requirements before changing MariaDB majors.

Update the StartOS version and release notes. Build both architectures, test the upgrade on a disposable server, and restore a native StartOS backup after uninstalling. Compare the asset photo and checkout history and check that the application key survived. Sign and release the tested archives with the local Atoll key.
