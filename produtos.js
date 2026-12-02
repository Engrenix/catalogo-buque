// =====================================================================
//  CATÁLOGO TERNURA FLORES: é só editar este arquivo.
//
//  • Mudar preço: troque o número em "preco" (use ponto: 149.90).
//  • Sem preço definido: use  preco: null  (aparece "Consulte o valor").
//  • Tirar um buquê do site: apague o bloco { ... } inteiro dele.
//  • Novo buquê: coloque a foto tratada em img/ e copie um bloco.
//  • A ordem aqui é a ordem em que aparecem no site.
// =====================================================================

const LOJA = {
  nome: "Ternura Flores",
  // Número do WhatsApp com 55 + DDD + número, só algarismos.
  whatsapp: "5534999632065",
};

const PRODUTOS = [
  { foto: "rosa-coracoes", nome: "Rosa vermelha com corações",
    descricao: "Uma rosa vermelha na embalagem com coraçõezinhos e laço.", preco: 15.90 },
  { foto: "rosa-cone-verde", nome: "Rosa no cone verde",
    descricao: "Rosa vermelha com mosquitinho, trigo e folhagens.", preco: 29.90 },
  { foto: "girassol", nome: "Girassol",
    descricao: "Um girassol com folhagens e laço amarelo.", preco: 39.90 },
  { foto: "mini-buque-rosas", nome: "Mini buquê de rosas",
    descricao: "Rosas vermelhas, alstroemérias brancas e mosquitinho.", preco: 49.90 },
  { foto: "buques-permanentes", nome: "Buquê permanente",
    descricao: "Flores que não murcham. Várias cores: pergunte as disponíveis. Valor de cada.", preco: 59.90 },
  { foto: "rosas-alstroemeria-amarela", nome: "Rosas com alstroemérias amarelas",
    descricao: "Rosas vermelhas, alstroemérias amarelas e mosquitinho.", preco: 69.90 },
  { foto: "lirios-brancos", nome: "Buquê de lírios brancos",
    descricao: "Lírios brancos, alstroemérias e laço amarelo.", preco: 69.90 },
  { foto: "rosas-mosquitinho", nome: "Rosas com mosquitinho",
    descricao: "Rosas vermelhas envoltas em mosquitinho.", preco: 85.90 },
  { foto: "rosas-alstroemeria-rosa", nome: "Rosas com alstroemérias rosas",
    descricao: "Rosas vermelhas, alstroemérias rosas e papel vermelho.", preco: 89.90 },
  { foto: "rosas-ferrero-celofane", nome: "Rosas com Ferrero Rocher",
    descricao: "Rosas vermelhas, alstroemérias e bombons Ferrero Rocher.", preco: 89.90 },
  { foto: "rosas-girassol-celofane", nome: "Rosas com girassol",
    descricao: "Rosas vermelhas, um girassol e bastante mosquitinho.", preco: 98.90 },
  { foto: "rosas-papel-dourado", nome: "Rosas no papel com borda dourada",
    descricao: "Rosas vermelhas, alstroemérias brancas e mosquitinho.", preco: 129.90 },
  { foto: "tres-girassois", nome: "Três girassóis",
    descricao: "Girassóis com mosquitinho, papel preto e laço amarelo.", preco: 129.90 },
  { foto: "rosas-papel-perolado", nome: "Rosas no papel perolado",
    descricao: "Rosas vermelhas, alstroemérias e laço vermelho e dourado.", preco: 139.90 },
  { foto: "rosas-cor-de-rosa", nome: "Rosas cor-de-rosa",
    descricao: "Rosas cor-de-rosa no papel rosa com borboletas.", preco: 139.90 },
  { foto: "rosas-girassol-rosa", nome: "Rosas e girassol no papel rosa",
    descricao: "Rosas vermelhas, um girassol e mosquitinho.", preco: 149.90 },
  { foto: "rosas-girassol-preto", nome: "Rosas e girassol no papel preto",
    descricao: "Rosas vermelhas, um girassol e mosquitinho.", preco: 149.90 },
  { foto: "rosas-alstroemeria-branca", nome: "Rosas com alstroemérias brancas",
    descricao: "Rosas vermelhas e alstroemérias brancas no papel vermelho.", preco: 149.90 },
  { foto: "cinco-girassois", nome: "Cinco girassóis",
    descricao: "Cinco girassóis com folhagens no papel branco LOVE.", preco: 149.90 },
  { foto: "rosas-love-creme", nome: "Rosas no papel LOVE creme",
    descricao: "Rosas vermelhas, alstroemérias rosas e mosquitinho.", preco: 159.90 },
  { foto: "rosas-com-dinheiro", nome: "Buquê de rosas com dinheiro",
    descricao: "Rosas vermelhas e alstroemérias com notas de dinheiro.", preco: 159.90 },
  { foto: "rosas-ferrero-preto", nome: "Rosas com Ferrero no papel preto",
    descricao: "Rosas vermelhas, bombons Ferrero Rocher e mosquitinho.", preco: 159.90 },
  { foto: "rosas-love-branco", nome: "Rosas no papel LOVE branco",
    descricao: "Rosas vermelhas com mosquitinho e laço vermelho.", preco: 159.90 },
  { foto: "rosas-papel-vermelho", nome: "Rosas no papel vermelho",
    descricao: "Rosas vermelhas com mosquitinho e laço dourado.", preco: 159.90 },
  { foto: "rosas-preto-dourado", nome: "Rosas no papel preto e dourado",
    descricao: "Rosas vermelhas com mosquitinho e folhagens.", preco: 159.90 },
  { foto: "rosas-ferrero-vermelho", nome: "Rosas com Ferrero no papel vermelho",
    descricao: "Rosas vermelhas, bombons Ferrero Rocher e alstroemérias.", preco: 189.90 },
  { foto: "rosas-trigo", nome: "Rosas com trigo",
    descricao: "Rosas vermelhas, trigo e mosquitinho no papel vermelho.", preco: 189.90 },
  { foto: "rosas-lirio-preto-dourado", nome: "Rosas e lírios no preto e dourado",
    descricao: "Rosas vermelhas, lírios brancos e mosquitinho.", preco: 198.90 },
  { foto: "rosas-lirios-brancos", nome: "Rosas com lírios brancos",
    descricao: "Rosas vermelhas, lírios brancos e mosquitinho no papel preto.", preco: 249.90 },
  { foto: "doze-rosas", nome: "Buquê de 12 rosas",
    descricao: "Doze rosas vermelhas com mosquitinho e trigo.", preco: 259.90 },
  { foto: "doze-rosas-arranjo", nome: "12 rosas com arranjo na frente",
    descricao: "O buquê de 12 rosas com um arranjo extra na frente.", preco: 289.90 },
  { foto: "coracao-rosas-ferrero", nome: "Coração de rosas com Ferrero",
    descricao: "Rosas vermelhas em formato de coração com bombons Ferrero Rocher.", preco: 289.90 },
  { foto: "rosa-cor-de-rosa", nome: "Botão de rosa avulso",
    descricao: "Um botão de rosa cor-de-rosa com mosquitinho e laço rosa.", preco: null },
];
