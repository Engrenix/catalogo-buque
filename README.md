# Catálogo Ternura Flores

Site de uma página com os buquês da Floricultura Ternura Flores. O pedido é feito pelo WhatsApp: não tem carrinho, banco de dados nem painel.

## Como mudar

- **Preço, nome, descrição ou número do WhatsApp:** edite `produtos.js` (as instruções estão no topo do arquivo).
- **Foto nova:** coloque a original em `fotos-originais/`, acrescente uma linha em `FOTOS` dentro de `ferramentas/tratar-fotos.py` (recorte e, se preciso, remendo para cobrir o preço) e rode `python3 ferramentas/tratar-fotos.py`. A foto tratada vai para `img/` e as medidas para `img/medidas.js`. Depois acrescente o bloco do buquê em `produtos.js`.

`fotos-originais/` fica só no computador (está no `.gitignore`), porque as fotos originais têm os preços antigos.

## Arquivos

- `index.html`, `estilo.css`, `app.js`: a página.
- `produtos.js`: a lista de buquês.
- `img/`: fotos tratadas em WebP.
