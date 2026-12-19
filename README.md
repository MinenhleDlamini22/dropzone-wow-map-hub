# Dropzone — WOW Map Hub

A static, mobile-friendly discovery prototype for PUBG MOBILE World of Wonder practice maps.

## Local preview

From the project directory, run:

```powershell
python -m http.server 4173 --bind 127.0.0.1
```

Then open `http://127.0.0.1:4173`.

## Public test site with GitHub Pages

1. Create a **public** GitHub repository and add these project files to its `main` branch.
2. In the repository, open **Settings → Pages** and set the source to **GitHub Actions**.
3. The included workflow deploys the site on each push to `main`. The test URL appears in the workflow's deployment summary.

## Prototype limitations

- Sign-in, account activation, saved maps, and submitted maps are demo-only and stored in each tester's browser. Testers do not share accounts, favorites, or submissions.
- Activation is simulated; the app does not send email or provide production authentication.
- Map submissions remain local and are not published or reviewed centrally.
- Photos load from Unsplash and require an internet connection.

Do not use real passwords in this prototype. A shared production release needs a backend for authentication, storage, and submission moderation.
