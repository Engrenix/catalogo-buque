# Catálogo Ternura Flores

Site de uma página com os buquês da Floricultura Ternura Flores. O pedido é feito pelo WhatsApp: não tem carrinho, banco de dados nem painel.

Cada buquê tem um **código** (B01, B02…). O código liga a linha da planilha à foto.

## Publicação e prévia no WhatsApp

O site é publicado pelo GitHub Actions (`.github/workflows/publicar.yml`) a cada mudança na `main`. Em **Settings → Pages**, o *Source* precisa estar em **GitHub Actions**.

Na publicação, `ferramentas/gerar-site.py` cria uma página por buquê (`/b/B05/`) com foto, nome e preço, e a imagem de prévia do catálogo. É esse link que vai na mensagem do WhatsApp: mostra a prévia do buquê e, ao tocar, abre o catálogo direto nele. Mudou a planilha ou a foto, a prévia se atualiza sozinha.

## Mudar preço, nome ou descrição

Abra `produtos.csv` no GitHub, clique no lápis (Edit) e altere a linha do buquê:

```
codigo,nome,preco,descricao
B05,Buquê permanente,"59,90",Flores que não murcham.
```

- **Preço:** pode escrever `"59,90"` (com aspas) ou `59.90`. Deixe vazio para aparecer "Consulte o valor".
- **Texto com vírgula** (nome ou descrição) vai entre aspas: `"Rosas, lírios e trigo"`.
- **Não mude o código**: é ele que acha a foto.
- **Tirar um buquê:** apague a linha. **Ordem no site:** a mesma da planilha, separada por faixa de preço.

Depois clique em **Commit changes**. O site atualiza em 1 ou 2 minutos.

## Trocar a foto de um buquê

Envie a foto nova para a pasta `img/` com o nome do código, substituindo a antiga: `B05.webp`, ou `B05.jpg` (se usar .jpg, apague o `B05.webp` antigo). Prefira foto em pé, com até uns 900 px de largura.

## Buquê novo

1. Coloque a foto em `img/` com um código novo, por exemplo `B34.jpg`.
2. Acrescente a linha `B34,Nome do buquê,"99,90",Descrição` em `produtos.csv`.

## Outros arquivos

- `loja.js`: nome da loja e número do WhatsApp.
- `index.html`, `estilo.css`, `app.js`: a página.
- `img/medidas.js`: tamanho das fotos tratadas (só ajuda a página a não pular enquanto carrega; foto nova funciona sem ele).
- `ferramentas/gerar-site.py`: monta o site publicado com as prévias (roda sozinho no GitHub).
- `ferramentas/tratar-fotos.py`: recorta as fotos originais e tira os preços. Rode `python3 ferramentas/tratar-fotos.py`. As originais ficam em `fotos-originais/`, só no computador (`.gitignore`), porque têm os preços antigos.
