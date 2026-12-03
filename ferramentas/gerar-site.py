"""Monta o site publicado em _site/, com as prévias para o WhatsApp.

O WhatsApp não roda JavaScript: para o link de um buquê mostrar foto, nome e
preço, cada buquê precisa de uma página fixa com as metatags (og:*). Este
script lê produtos.csv e cria:

  _site/b/B05/index.html   página do link, que leva direto ao buquê no catálogo
  _site/b/B05/previa.jpg   imagem da prévia (1200x630)
  _site/og/capa.jpg        prévia do link do catálogo

Roda sozinho no GitHub (Actions) a cada mudança. Para testar no computador:
  python3 ferramentas/gerar-site.py http://localhost:8731/
"""
import csv, html, re, shutil, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "_site"
ARQUIVOS = ["index.html", "estilo.css", "app.js", "loja.js", "produtos.csv"]
CAPA = ["B16", "B21", "B32"]  # buquês que aparecem na prévia do catálogo

VINHO, VINHO_ESCURO, CREME = "#7b1e3a", "#5c1229", "#fffaf7"
TEXTO, TEXTO_2 = "#2a1a1f", "#5e4a50"

FONTES_TITULO = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
    "/System/Library/Fonts/Supplemental/Georgia Bold.ttf",
]
FONTES_TEXTO = [
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/System/Library/Fonts/Supplemental/Arial.ttf",
]


def fonte(lista, tamanho):
    for f in lista:
        if Path(f).exists():
            return ImageFont.truetype(f, tamanho)
    return ImageFont.load_default(size=tamanho)


def numero(txt):
    t = re.sub(r"[^\d,.]", "", txt or "")
    t = re.sub(r"\.(?=\d{3}(\D|$))", "", t).replace(",", ".")
    return float(t) if t else None


def real(v):
    return "R$ " + f"{v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def ler_produtos():
    linhas = list(csv.reader((RAIZ / "produtos.csv").read_text(encoding="utf-8-sig").splitlines()))
    cab = [c.strip().lower() for c in linhas[0]]
    i_cod, i_nome, i_preco, i_desc = (cab.index(c) for c in ("codigo", "nome", "preco", "descricao"))
    produtos = []
    for l in linhas[1:]:
        if not any(c.strip() for c in l):
            continue
        # mesmo conserto do app.js: preço 159,90 digitado sem aspas
        if len(l) > len(cab) and re.fullmatch(r"(R\$)?\s*[\d.]+", l[i_preco].strip(), re.I) \
                and re.fullmatch(r"\d{1,2}", l[i_preco + 1].strip()):
            l[i_preco:i_preco + 2] = [l[i_preco] + "," + l[i_preco + 1]]
        if len(l) > len(cab):
            l[len(cab) - 1:] = [",".join(l[len(cab) - 1:])]
        if not l[i_cod].strip() or not l[i_nome].strip():
            continue
        produtos.append({
            "codigo": l[i_cod].strip(), "nome": l[i_nome].strip(),
            "preco": numero(l[i_preco]), "descricao": (l[i_desc] if len(l) > i_desc else "").strip(),
        })
    return produtos


def foto(codigo):
    for ext in ("webp", "jpg", "jpeg", "png", "WEBP", "JPG", "JPEG", "PNG"):
        f = RAIZ / "img" / f"{codigo}.{ext}"
        if f.exists():
            return f
    return None


def preencher(im, w, h):
    """Recorta a foto para caber exatamente em w x h, mirando um pouco acima do centro."""
    return ImageOps.fit(ImageOps.exif_transpose(im).convert("RGB"), (w, h), Image.LANCZOS, centering=(0.5, 0.4))


def quebrar(draw, texto, f, largura):
    linhas, atual = [], ""
    for palavra in texto.split():
        teste = f"{atual} {palavra}".strip()
        if draw.textlength(teste, font=f) <= largura or not atual:
            atual = teste
        else:
            linhas.append(atual)
            atual = palavra
    return linhas + [atual] if atual else linhas


def painel(fotos, titulo, preco, rodape, rotulo="TERNURA FLORES"):
    """Imagem 1200x630: fotos à esquerda, texto à direita, faixa vinho embaixo."""
    W, H = 1200, 630
    im = Image.new("RGB", (W, H), CREME)
    x = 0
    larg = 520 // len(fotos) if len(fotos) > 1 else 520
    for f in fotos:
        im.paste(preencher(Image.open(f), larg, H), (x, 0))
        x += larg
    d = ImageDraw.Draw(im)
    esq, larg_txt = x + 56, W - x - 100
    d.text((esq, 70), rotulo, font=fonte(FONTES_TEXTO, 26), fill=VINHO)
    f_tit = fonte(FONTES_TITULO, 58)
    linhas = quebrar(d, titulo, f_tit, larg_txt)
    if len(linhas) > 3:
        f_tit = fonte(FONTES_TITULO, 46)
        linhas = quebrar(d, titulo, f_tit, larg_txt)[:4]
    y = 128
    for linha in linhas:
        d.text((esq, y), linha, font=f_tit, fill=TEXTO)
        y += int(f_tit.size * 1.18)
    if preco:
        d.text((esq, y + 24), preco, font=fonte(FONTES_TITULO, 64), fill=VINHO)
    d.text((esq, H - 110), rodape, font=fonte(FONTES_TEXTO, 28), fill=TEXTO_2)
    d.rectangle((0, H - 16, W, H), fill=VINHO_ESCURO)
    return im


PAGINA = """<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titulo} · Ternura Flores</title>
<meta name="description" content="{descricao}">
<meta property="og:type" content="product">
<meta property="og:site_name" content="Ternura Flores">
<meta property="og:title" content="{titulo}">
<meta property="og:description" content="{descricao}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{imagem}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#7b1e3a">
<meta http-equiv="refresh" content="0; url={destino}">
<script>location.replace({destino_js});</script>
</head>
<body style="font-family:sans-serif;text-align:center;padding:40px">
<p><a href="{destino}">Ver {nome} no catálogo</a></p>
</body>
</html>
"""


def main():
    base = (sys.argv[1] if len(sys.argv) > 1 else "").rstrip("/") + "/"
    if base == "/":
        sys.exit("Informe o endereço do site, ex.: python3 ferramentas/gerar-site.py https://engrenix.github.io/catalogo-buque/")
    shutil.rmtree(SAIDA, ignore_errors=True)
    SAIDA.mkdir()
    for a in ARQUIVOS:
        shutil.copy(RAIZ / a, SAIDA / a)
    shutil.copytree(RAIZ / "img", SAIDA / "img")

    produtos = ler_produtos()

    # prévia do catálogo
    (SAIDA / "og").mkdir()
    fotos_capa = [f for f in (foto(c) for c in CAPA) if f] or [f for f in (foto(p["codigo"]) for p in produtos[:3]) if f]
    painel(fotos_capa, "Ternura Flores", "Buquês", "Escolha o seu e peça pelo WhatsApp", rotulo="FLORICULTURA") \
        .save(SAIDA / "og" / "capa.jpg", "JPEG", quality=82, optimize=True, progressive=True)
    ind = (SAIDA / "index.html").read_text(encoding="utf-8")
    ind = ind.replace('content="og/capa.jpg"', f'content="{base}og/capa.jpg"')
    ind = ind.replace('<meta property="og:type"', f'<meta property="og:url" content="{base}">\n<meta property="og:type"', 1)
    (SAIDA / "index.html").write_text(ind, encoding="utf-8")

    # uma página por buquê
    for p in produtos:
        pasta = SAIDA / "b" / p["codigo"]
        pasta.mkdir(parents=True)
        preco = real(p["preco"]) if p["preco"] is not None else "Consulte o valor"
        f = foto(p["codigo"])
        if f:
            painel([f], p["nome"], preco, "Toque para ver e pedir") \
                .save(pasta / "previa.jpg", "JPEG", quality=82, optimize=True, progressive=True)
            imagem = f"{base}b/{p['codigo']}/previa.jpg"
        else:
            imagem = f"{base}og/capa.jpg"
        destino = f"../../#{p['codigo']}"
        e = lambda t: html.escape(t, quote=True)
        (pasta / "index.html").write_text(PAGINA.format(
            titulo=e(f"{p['nome']} · {preco}"),
            descricao=e(f"{p['descricao']} Código {p['codigo']}. Peça pelo WhatsApp."),
            url=e(f"{base}b/{p['codigo']}/"), imagem=e(imagem), nome=e(p["nome"]),
            destino=destino, destino_js=f'"{destino}"'), encoding="utf-8")
        if not f:
            print(f"aviso: {p['codigo']} sem foto em img/")
    print(f"{len(produtos)} buquês, site em {SAIDA}")


if __name__ == "__main__":
    main()
