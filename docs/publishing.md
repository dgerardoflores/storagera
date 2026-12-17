# Publishing / Publicación

The workflow `publish.yml` runs on pushes to `main` after `NPM_PUBLISH_ENABLED` is set to `true`. It checks the repository URL, tests and audit, and publishes only a version not already on npm. Update the version explicitly in `package.json` following SemVer. No automatic patch bump is performed.

El workflow publica desde `main` cuando se activa `NPM_PUBLISH_ENABLED`. Verifica las pruebas y omite versiones existentes. Actualiza la versión según SemVer.

Configure npm Trusted Publishing for `@gerardofloresdev/dom-storage` with repository `dgerardoflores/dom-storage`, workflow `publish.yml` and environment `npm`. Allow direct publishing if using the included workflow. Protect the GitHub `npm` environment with required reviewers where available. Set the repository variable only after configuring trust. The publish job alone has OIDC permission. No long-lived npm token is required for subsequent releases.

Configura Trusted Publishing en npm con el repositorio, workflow y entorno anteriores. Protege el entorno de GitHub y activa la variable después de configurar la confianza.

The first version may require an authenticated bootstrap publication before npm allows configuring a trusted publisher. A local bootstrap does not carry GitHub provenance. Subsequent public releases from the public GitHub repository can include provenance. See [npm Trusted Publishing](https://docs.npmjs.com/trusted-publishers/).

La primera versión puede requerir una publicación autenticada inicial. Una publicación local no incluye procedencia de GitHub. Las siguientes pueden generarla desde Actions.
