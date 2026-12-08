# Privacy and local data

Finora does not require an account or connect to banks. Its application code stores financial records locally in the browser, without an application-operated cloud database. LocalStorage and exported CSV/JSON files are not encrypted by Finora. Anyone with access to the browser profile or backup files may be able to read them. Avoid entering account numbers, credentials or other sensitive identifiers.

Backups are user-managed. Clearing site data, changing origin or browser profile, or losing the device can make records unavailable. Export JSON before moving to a deployed origin. Restore only trusted backups; restoration replaces the current ledger after confirmation.

The service worker caches public application assets, not financial records. Offline availability depends on browser support and successful initial caching. Hosting providers may process ordinary request metadata such as IP addresses; this document does not make claims about their retention policies. Browser extensions and device access are outside Finora's control.
