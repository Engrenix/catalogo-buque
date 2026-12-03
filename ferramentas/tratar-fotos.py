"""Trata as fotos originais e gera as imagens do site em img/.

Para cada foto: recorta o buquê (tirando o preço quando ele está na borda),
cobre o preço com um pedaço do fundo quando ele está no meio,
dá um leve realce de cor e nitidez e salva em WebP.

Uso (na pasta do projeto):  python3 ferramentas/tratar-fotos.py
Coordenadas em pixels da foto original: (esquerda, topo, direita, base).
"""
from pathlib import Path
from PIL import Image, ImageEnhance, ImageFilter

RAIZ = Path(__file__).resolve().parent.parent
ORIGEM = RAIZ / "fotos-originais"
DESTINO = RAIZ / "img"
LARGURA_MAX = 900

# código do buquê (o mesmo de produtos.csv): (foto original, recorte, [remendos])
# remendo = (caixa a cobrir, deslocamento (dx, dy) de onde copiar o fundo)
FOTOS = {
    "B01": ("IMG_1174.JPG.jpeg", (0, 40, 900, 1560), [((562, 630, 900, 935), (0, -320))]),
    "B33": ("IMG_1175.JPG.jpeg", (100, 0, 1050, 1448), []),
    "B03": ("IMG_1176.JPG.jpeg", (0, 330, 900, 1600), []),
    "B04": ("IMG_1177.JPG.jpeg", (0, 330, 720, 1280), [((370, 794, 456, 882), (0, 80))]),
    "B06": ("IMG_1178.JPG.jpeg", (0, 280, 900, 1600), []),
    "B10": ("IMG_1179.JPG.jpeg", (0, 240, 900, 1600), []),
    "B07": ("IMG_1180.JPG.jpeg", (0, 410, 900, 1600), []),
    "B08": ("IMG_1181.JPG.jpeg", (620, 330, 1217, 1080), []),
    "B11": ("IMG_1182.JPG.jpeg", (0, 90, 900, 1395), []),
    "B05": ("IMG_1183.JPG.jpeg", (0, 760, 900, 1600), []),
    "B02": ("IMG_1184.JPG.jpeg", (0, 240, 900, 1600), []),
    "B12": ("IMG_1185.JPG.jpeg", (0, 315, 900, 1600), []),
    "B14": ("IMG_1186.JPG.jpeg", (0, 320, 900, 1600), []),
    "B15": ("IMG_1187.JPG.jpeg", (0, 320, 900, 1600), []),
    "B22": ("IMG_1188.JPG.jpeg", (80, 0, 900, 770), []),
    "B16": ("IMG_1189.JPG.jpeg", (0, 320, 900, 1600), []),
    "B17": ("IMG_1190.JPG.jpeg", (0, 330, 900, 1600), []),
    "B18": ("IMG_1191.JPG.jpeg", (0, 330, 900, 1600), []),
    "B19": ("IMG_1192.JPG.jpeg", (0, 0, 560, 760), []),
    "B23": ("IMG_1193.JPG.jpeg", (0, 365, 900, 1600), []),
    "B24": ("IMG_1194.JPG.jpeg", (0, 395, 900, 1600), []),
    "B25": ("IMG_1195.JPG.jpeg", (0, 340, 900, 1600), []),
    "B26": ("IMG_1196.JPG.jpeg", (0, 170, 900, 1318), []),
    "B27": ("IMG_1197.JPG.jpeg", (460, 480, 900, 1110), []),
    "B28": ("IMG_1198.JPG.jpeg", (40, 20, 880, 730), []),
    "B29": ("IMG_1199.JPG.jpeg", (0, 300, 900, 1372), []),
    "B30": ("IMG_1200.JPG.jpeg", (110, 185, 780, 745), []),
    "B31": ("IMG_1200.JPG.jpeg", (100, 900, 900, 1600), []),
    "B32": ("IMG_1201.JPG.jpeg", (20, 60, 760, 715), []),
    "B13": ("WhatsApp Image 2026-12-02 at 16.59.01.jpeg", (0, 190, 900, 1425), []),
    "B09": ("89,90.jpeg", (0, 240, 900, 1480), []),
    "B20": ("159,90.jpeg", (60, 40, 1120, 1010), []),
    "B21": ("159,90.WEBP", (0, 290, 941, 1466), []),
    "B34": ("69,90-lirios-rosa.jpeg", (0, 130, 900, 1540), []),
}


def remendar(im, caixa, desloc, borda=14):
    """Cobre a caixa com o fundo copiado de outro ponto, com borda suave."""
    x0, y0, x1, y1 = caixa
    dx, dy = desloc
    pedaco = im.crop((x0 + dx, y0 + dy, x1 + dx, y1 + dy))
    mascara = Image.new("L", pedaco.size, 0)
    mascara.paste(255, (borda, borda, pedaco.width - borda, pedaco.height - borda))
    mascara = mascara.filter(ImageFilter.GaussianBlur(borda / 2))
    im.paste(pedaco, (x0, y0), mascara)


def tratar(nome, arquivo, recorte, remendos):
    im = Image.open(ORIGEM / arquivo).convert("RGB")
    for caixa, desloc in remendos:
        remendar(im, caixa, desloc)
    im = im.crop(recorte)
    if im.width > LARGURA_MAX:
        im = im.resize((LARGURA_MAX, round(im.height * LARGURA_MAX / im.width)), Image.LANCZOS)
    im = ImageEnhance.Color(im).enhance(1.08)
    im = ImageEnhance.Contrast(im).enhance(1.04)
    im = im.filter(ImageFilter.UnsharpMask(radius=1.2, percent=60, threshold=2))
    im.save(DESTINO / f"{nome}.webp", "WEBP", quality=80, method=6)
    return im.size


if __name__ == "__main__":
    DESTINO.mkdir(exist_ok=True)
    medidas = {}
    for nome, (arquivo, recorte, remendos) in FOTOS.items():
        w, h = tratar(nome, arquivo, recorte, remendos)
        medidas[nome] = [w, h]
        print(f"{nome:30} {w}x{h}  proporção {w / h:.2f}")
    # largura e altura de cada foto, para a página reservar o espaço certo
    linhas = ",\n".join(f'  "{n}": [{w}, {h}]' for n, (w, h) in medidas.items())
    (DESTINO / "medidas.js").write_text(
        "// Gerado por ferramentas/tratar-fotos.py. Não editar à mão.\n"
        f"window.MEDIDAS = {{\n{linhas}\n}};\n", encoding="utf-8")
