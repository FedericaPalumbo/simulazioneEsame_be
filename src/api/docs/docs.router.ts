import { Router } from "express";
import path from "node:path";

// Documentazione interattiva (Swagger UI) per provare le api dal browser: http://localhost:3000/api-docs
// Non è un'api dell'applicazione (è montata fuori da /api, in app.ts): serve una pagina HTML che carica
// Swagger UI da CDN e legge la specifica OpenAPI academy-def.yaml (nella cartella del package.json).
// Non richiede pacchetti npm. Per le api protette: Authorize -> incollare il token ottenuto dal login.
const router = Router();

const html = `<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="utf-8">
  <title>Academy API</title>
  <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css">
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.ui = SwaggerUIBundle({
      url: '/api-docs/academy-def.yaml',
      dom_id: '#swagger-ui',
      persistAuthorization: true
    });
  </script>
</body>
</html>`;

router.get('/', (req, res) => {
    res.type('html').send(html);
});

router.get('/academy-def.yaml', (req, res) => {
    // __dirname = src/api/docs (con tsx) oppure dist/api/docs (dopo build): 3 livelli sopra c'è la root del progetto
    res.type('text/yaml').sendFile(path.resolve(__dirname, '../../../academy-def.yaml'));
});

export default router;
