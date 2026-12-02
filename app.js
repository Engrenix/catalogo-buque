// Monta o catálogo a partir de produtos.js. Não precisa mexer aqui.
(function () {
  const FAIXAS = [
    { titulo: "Até R$ 50", id: "ate-50", ate: 50 },
    { titulo: "De R$ 50 a R$ 150", id: "50-a-150", ate: 150 },
    { titulo: "Acima de R$ 150", id: "acima-150", ate: Infinity },
  ];

  const real = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  function linkWhats(texto) {
    return `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(texto)}`;
  }

  const ICONE = document.querySelector("#contato svg").outerHTML;

  function cartao(p, i) {
    const art = document.createElement("article");
    art.className = "cartao";
    const [w, h] = (window.MEDIDAS || {})[p.foto] || [900, 1200];
    const preco = p.preco == null ? "Consulte o valor" : real(p.preco);
    const msg = p.preco == null
      ? `Olá! Vi no catálogo e quero o buquê "${p.nome}". Qual o valor?`
      : `Olá! Vi no catálogo e quero o buquê "${p.nome}" (${real(p.preco)}).`;
    art.innerHTML = `
      <img src="img/${p.foto}.webp" width="${w}" height="${h}" alt="${p.nome}"
           ${i < 2 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
      <div class="cartao-texto">
        <h3>${p.nome}</h3>
        <p class="descricao">${p.descricao}</p>
        <p class="preco${p.preco == null ? " consulte" : ""}">${preco}</p>
        <a class="botao-whats" href="${linkWhats(msg)}" target="_blank" rel="noopener">
          ${ICONE} Pedir pelo WhatsApp
        </a>
      </div>`;
    return art;
  }

  const raiz = document.getElementById("catalogo");
  let indice = 0;
  const grupos = FAIXAS.map((f) => ({ titulo: f.titulo, id: f.id, itens: [] }));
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
        <span class="faixa-nome">${g.titulo}</span>
        <span class="faixa-qtd">${g.itens.length} ${g.itens.length === 1 ? "buquê" : "buquês"}</span>
        <span class="faixa-seta" aria-hidden="true">›</span>
      </a>`)
    .join("");

  document.getElementById("contato").href =
    linkWhats("Olá! Vi o catálogo da Ternura Flores e queria tirar uma dúvida.");
})();
