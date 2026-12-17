# Juzkiw Law

The main branch holds the React source, public page content and approved images. The production branch holds only the generated public site. Plesk must deploy production only. Never serve the source checkout.

Use Node 22, npm ci and npm run release in a clean checkout. Review reports/current-urls.csv and public/ before publishing. The public build uses telephone and email. The optional Node form server needs separate environment configuration.

Commit source changes on main. Run node release-commit.mjs after a successful build to create a linked production commit. Push both branches atomically with git push --atomic origin main production. Pull production in Plesk and verify the homepage, sitemap and redirects. To roll back, revert the source change and repeat the release process.
