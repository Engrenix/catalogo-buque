// Monta o catálogo a partir de produtos.csv. Não precisa mexer aqui.
(async function () {
  const FAIXAS = [
    // antes + valor: o texto dos quadradinhos do topo
    { titulo: "Até R$ 50", antes: "Até", valor: "R$ 50", id: "ate-50", ate: 50 },
    { titulo: "De R$ 50 a R$ 150", antes: "De R$ 50 a", valor: "R$ 150", id: "50-a-150", ate: 150 },
    { titulo: "Acima de R$ 150", antes: "Acima de", valor: "R$ 150", id: "acima-150", ate: Infinity },
  ];

  // Lê o CSV (aceita campos entre aspas, com vírgula dentro).
  function lerCSV(texto) {
    const linhas = [];
    let campo = "", linha = [], aspas = false;
    texto = texto.replace(/^\uFEFF/, "");
    for (let i = 0; i < texto.length; i++) {
      const c = texto[i];
      if (aspas) {
        if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
        else if (c === '"') aspas = false;
        else campo += c;
      } else if (c === '"') aspas = true;
      else if (c === ",") { linha.push(campo); campo = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && texto[i + 1] === "\n") i++;
        linha.push(campo); linhas.push(linha); linha = []; campo = "";
      } else campo += c;
    }
    if (campo || linha.length) { linha.push(campo); linhas.push(linha); }
    return linhas.filter((l) => l.some((c) => c.trim()));
  }

  // "159,90", "159.90" ou "R$ 159,90" viram 159.9; vazio vira null (Consulte o valor).
  function numero(txt) {
    const t = (txt || "").replace(/[^\d,.]/g, "").replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".");
    return t ? Number(t) : null;
  }

  async function carregarProdutos() {
    const texto = window.PRODUTOS_CSV ??
      await fetch("produtos.csv", { cache: "no-cache" }).then((r) => r.text());
    const [cab, ...linhas] = lerCSV(texto);
    const col = (n) => cab.findIndex((c) => c.trim().toLowerCase() === n);
    const [iCod, iNome, iPreco, iDesc] = ["codigo", "nome", "preco", "descricao"].map(col);
    return linhas.map((l) => {
      // preço digitado sem aspas (159,90) quebra em duas colunas: junta de volta
      if (l.length > cab.length && /^(R\$)?\s*[\d.]+$/i.test(l[iPreco].trim()) && /^\d{1,2}$/.test(l[iPreco + 1].trim())) {
        l.splice(iPreco, 2, l[iPreco] + "," + l[iPreco + 1]);
      }
      if (l.length > cab.length) l.splice(cab.length - 1, Infinity, l.slice(cab.length - 1).join(","));
      return {
        codigo: l[iCod].trim(),
        nome: l[iNome].trim(),
        preco: numero(l[iPreco]),
        descricao: (l[iDesc] || "").trim(),
      };
    }).filter((p) => p.codigo && p.nome);
  }

  const PRODUTOS = await carregarProdutos();

  const real = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  function linkWhats(texto) {
    return `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(texto)}`;
  }

  // endereço do catálogo (ex.: https://engrenix.github.io/catalogo-buque/)
  const BASE = location.origin + location.pathname.replace(/[^/]*$/, "");
  // link de cada buquê: abre a prévia no WhatsApp e leva direto ao item
  const linkItem = (p) => `${BASE}b/${p.codigo}/`;

  const ICONE = document.querySelector("#contato svg").outerHTML;

  function cartao(p, i) {
    const art = document.createElement("article");
    art.className = "cartao";
    art.id = p.codigo;
    const [w, h] = (window.MEDIDAS || {})[p.codigo] || [900, 1200];
    const preco = p.preco == null ? "Consulte o valor" : real(p.preco);
    const msg = p.preco == null
      ? `Olá! Vi no catálogo e quero o buquê ${p.codigo} "${p.nome}". Qual o valor?\n${linkItem(p)}`
      : `Olá! Vi no catálogo e quero o buquê ${p.codigo} "${p.nome}" (${real(p.preco)}).\n${linkItem(p)}`;
    art.innerHTML = `
      <img src="img/${p.codigo}.webp" data-codigo="${p.codigo}" width="${w}" height="${h}" alt="${p.nome}"
           ${i < 2 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
      <div class="cartao-texto">
        <h3>${p.nome}</h3>
        <p class="descricao">${p.descricao}</p>
        <p class="preco${p.preco == null ? " consulte" : ""}">${preco}</p>
        <a class="botao-whats" href="${linkWhats(msg)}" target="_blank" rel="noopener">
          ${ICONE} Pedir pelo WhatsApp
        </a>
      </div>`;
    // foto pode ser .webp, .jpg, .jpeg ou .png com o nome do código
    const img = art.querySelector("img");
    const extras = ["jpg", "jpeg", "png"];
    img.onerror = () => { const e = extras.shift(); if (e) img.src = `img/${p.codigo}.${e}`; };
    return art;
  }

  const raiz = document.getElementById("catalogo");
  let indice = 0;
  const grupos = FAIXAS.map((f) => ({ ...f, itens: [] }));
  const semPreco = { titulo: "Consulte o valor", id: "consulte", itens: [] };
  for (const p of PRODUTOS) {
    if (p.preco == null) { semPreco.itens.push(p); continue; }
    const g = FAIXAS.findIndex((f) => p.preco <= f.ate);
    grupos[g].itens.push(p);
  }
  for (const g of [...grupos, semPreco]) {
    if (!g.itens.length) continue;
    const sec = document.createElement("section");
    sec.className = "faixa";
    sec.id = g.id;
    sec.innerHTML = `<h2>${g.titulo}</h2>`;
    for (const p of g.itens) sec.appendChild(cartao(p, indice++));
    if (g !== semPreco) {
      sec.insertAdjacentHTML("beforeend",
        '<a class="trocar-faixa" href="#faixas">↑ Ver outra faixa de preço</a>');
    }
    raiz.appendChild(sec);
  }

  // botões "Quanto você quer gastar?" (só das faixas que têm buquê)
  document.getElementById("faixas-botoes").innerHTML = grupos
    .filter((g) => g.itens.length)
    .map((g) => `
      <a class="faixa-botao" href="#${g.id}">
        <span class="faixa-de">${g.antes}</span>
        <span class="faixa-valor">${g.valor}</span>
      </a>`)
    .join("");

  // veio pelo link de um buquê (#B05): rola até ele e destaca
  function abrirItem() {
    const alvo = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!alvo || !alvo.classList.contains("cartao")) return;
    alvo.scrollIntoView({ block: "start" });
    alvo.classList.add("destaque");
    setTimeout(() => alvo.classList.remove("destaque"), 4000);
  }
  abrirItem();
  addEventListener("hashchange", abrirItem);

  document.getElementById("contato").href =
    linkWhats("Olá! Vi o catálogo da Ternura Flores e queria tirar uma dúvida.");
})();
