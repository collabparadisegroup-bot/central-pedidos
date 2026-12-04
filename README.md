# Central de Pedidos Collab Paradise · app

App (PWA) da Central de Pedidos: abre no celular e no computador e se instala pelo link.
Os dados (login, clientes, marcas, catálogos, pedidos) continuam na Central do Google Apps Script;
este projeto guarda só as telas.

- `index.html`, `app.css`, `app.js`: telas do app
- `config.js`: endereço da Central (Apps Script)
- `sw.js`, `manifest.webmanifest`, `icons/`: instalação e atualização automática
- `apps-script/Api.gs`: a "porta" que precisa estar na Central para o app conversar com ela
