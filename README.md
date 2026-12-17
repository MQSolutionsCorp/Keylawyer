# Juzkiw Law

The main branch holds the React source, public page content and approved images. The production branch holds only the generated public site. Plesk must deploy production only. Never serve the source checkout.

Use Node 22, npm ci and npm run release in a clean checkout. Review reports/current-urls.csv and public/ before publishing. The homepage and Contact Us form submit to the dedicated Key Lawyer endpoint on www.keybusinesslaw.com. Production credentials stay on the mail server. Client Intake embeds the shared Key Business Law booking calendar. The appointment page retains telephone and email links.

Commit source changes on main. Run node release-commit.mjs after a successful build to create a linked production commit. Push both branches atomically with git push --atomic origin main production. Pull production in Plesk and verify the homepage, sitemap and redirects. To roll back, revert the source change and repeat the release process.
