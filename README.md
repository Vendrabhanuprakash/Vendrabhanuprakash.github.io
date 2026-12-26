# Vendra Bhanu Prakash — Developer portfolio

A static GitHub Pages portfolio for Python, full-stack, AI/data and game development work.
Live site: https://vendrabhanuprakash.github.io/

## Run locally
Run `python -m http.server 8000` at the repository root, then open http://localhost:8000.
Use HTTP rather than opening index.html directly; the certificate manifest is fetched over HTTP.

## Update projects
The game features and searchable project directory are in index.html. Edit the corresponding article, update its data-project-group and data-project-search attributes, and keep actual status and repository/demo URLs accurate. The original interactive 3D and classifier demos are preserved.

## Add a certificate
1. Redact any private data and confirm permission to publish the document.
2. Upload the original PDF, JPG, PNG or WebP to assets/certificates/documents/.
3. Optionally upload a thumbnail to assets/certificates/thumbnails/.
4. Edit data/certificates.json, adding one object per credential. Example schema (not an actual credential):
```json
{
  "title": "Exact certificate name",
  "issuingOrganization": "Actual issuer",
  "issuedDate": "YYYY-MM",
  "category": "Training",
  "documentPath": "assets/certificates/documents/your-file.pdf",
  "thumbnailPath": "assets/certificates/thumbnails/your-file.webp",
  "credentialUrl": "https://issuer.example/verify"
}
```
The manifest must be a JSON array. Thumbnail and credential link are optional. The gallery supports search and category filtering, in-page image/PDF preview, image zoom, previous/next, direct open and download. Native PDF rendering depends on browser support; the open/download links remain available.

Do not add fake credentials. The manifest initially contains no documents because the owner's originals have not yet been supplied.

## Deployment
GitHub Pages serves the main branch root. Test links, mobile layout, certificate preview, filters, existing 3D scenes and classifier before publishing. No API keys, user data or private source code belong in this public repository.
