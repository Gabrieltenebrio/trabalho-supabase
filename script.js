// ============================================================
// CONEXÃO COM O SUPABASE
// ============================================================

// Endereço do projeto Supabase
const SUPABASE_URL = "https://sumgriihczgtshwdorjv.supabase.co";

// Chave pública do projeto
// Pegue em: Project Settings -> API Keys -> "Publishable key" (sb_publishable_...)
const SUPABASE_ANON_KEY = "sb_publishable_X9on4HQCtK6yeTjnE4Tn9g_D2FNUsKm";

// Cliente para conversar com o Supabase
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Nomes de tabela tentados em ordem (a apostila usa "produtoV";
// o painel do Supabase mostra "produto")
const TABELAS = ["produto", "produtoV"];

// ============================================================
// ELEMENTOS DO HTML
// ============================================================
const listaProdutos = document.getElementById("listaProdutos");
const campoBusca = document.getElementById("campoBusca");
const filtros = document.getElementById("filtros");
const contador = document.getElementById("contador");
const aviso = document.getElementById("aviso");

// Estado da tela
let todosProdutos = [];
let categoriaAtiva = "Todos";
let termoBusca = "";

// Produtos de exemplo, usados só se o banco não responder
const DEMO = [
  { id: 1, nome: "Smartphone", descricao: "eletronico", categoria: "Eletrônicos" },
  { id: 2, nome: "Fone de ouvido", descricao: "eletronico", categoria: "Eletrônicos" },
  { id: 3, nome: "Smartwatch", descricao: "eletronico", categoria: "Eletrônicos" },
  { id: 4, nome: "Liquidificador", descricao: "cozinha", categoria: "Casa e cozinha" },
  { id: 5, nome: "Cafeteira", descricao: "cozinha", categoria: "Casa e cozinha" },
  { id: 6, nome: "Air fryer", descricao: "cozinha", categoria: "Casa e cozinha" }
];

// ============================================================
// FUNÇÕES AUXILIARES
// ============================================================

// Evita que texto vindo do banco seja interpretado como HTML
function esc(valor) {
  return String(valor ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Escolhe um emoji para quando o produto não tem foto
function emojiDoProduto(p) {
  const t = `${p.nome} ${p.categoria}`.toLowerCase();
  if (t.includes("smartphone") || t.includes("celular")) return "📱";
  if (t.includes("fone")) return "🎧";
  if (t.includes("watch") || t.includes("relógio")) return "⌚";
  if (t.includes("liquidificador")) return "🥤";
  if (t.includes("cafeteira") || t.includes("café")) return "☕";
  if (t.includes("fryer") || t.includes("fritadeira")) return "🍟";
  if (t.includes("notebook") || t.includes("computador")) return "💻";
  if (t.includes("eletr")) return "🔌";
  if (t.includes("cozinha") || t.includes("casa")) return "🏠";
  return "📦";
}

function formatarPreco(valor) {
  if (valor === null || valor === undefined || valor === "") return "";
  const n = Number(valor);
  if (Number.isNaN(n)) return "";
  return "R$ " + n.toFixed(2).replace(".", ",");
}

// ============================================================
// BUSCAR OS PRODUTOS NO SUPABASE
// ============================================================
async function carregarProdutos() {
  // Mostra "esqueletos" enquanto carrega
  listaProdutos.innerHTML = '<div class="skeleton"></div>'.repeat(6);

  for (const tabela of TABELAS) {
    const { data, error } = await supabaseClient.from(tabela).select("*");

    if (!error) {
      console.log(`Dados da tabela ${tabela}:`, data);
      // Remove espaços e quebras de linha sobrando nos textos (ex.: "Smartphone\n")
      todosProdutos = (data || []).map(p => {
        const limpo = {};
        for (const [chave, valor] of Object.entries(p)) {
          limpo[chave] = typeof valor === "string" ? valor.trim() : valor;
        }
        return limpo;
      });
      montarFiltros();
      renderizar();
      return;
    }
    console.warn(`Tabela ${tabela} falhou:`, error.message);
  }

  // Nenhuma tabela respondeu: usa demonstração e avisa
  aviso.hidden = false;
  aviso.textContent =
    "Não consegui ler o banco (confira o nome da tabela e a policy RLS de SELECT). " +
    "Mostrando produtos de demonstração.";
  todosProdutos = DEMO;
  montarFiltros();
  renderizar();
}

// ============================================================
// FILTROS POR CATEGORIA
// ============================================================
function montarFiltros() {
  const categorias = [
    "Todos",
    ...new Set(todosProdutos.map(p => p.categoria).filter(Boolean))
  ];

  filtros.innerHTML = categorias
    .map(c => `<button class="chip ${c === categoriaAtiva ? "ativo" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`)
    .join("");
}

filtros.addEventListener("click", e => {
  const botao = e.target.closest(".chip");
  if (!botao) return;
  categoriaAtiva = botao.dataset.cat;
  montarFiltros();
  renderizar();
});

campoBusca.addEventListener("input", e => {
  termoBusca = e.target.value.trim().toLowerCase();
  renderizar();
});

// ============================================================
// MOSTRAR OS PRODUTOS NA PÁGINA
// ============================================================
function renderizar() {
  const visiveis = todosProdutos.filter(p => {
    const bateCategoria = categoriaAtiva === "Todos" || p.categoria === categoriaAtiva;
    const texto = [p.nome, p.descricao, p.categoria, p.cidade].join(" ").toLowerCase();
    return bateCategoria && texto.includes(termoBusca);
  });

  contador.textContent = `${visiveis.length} ${visiveis.length === 1 ? "item" : "itens"}`;

  if (visiveis.length === 0) {
    listaProdutos.innerHTML = '<p class="vazio">Nenhum produto encontrado 😕</p>';
    return;
  }

  listaProdutos.innerHTML = visiveis.map((p, i) => {
    const preco = formatarPreco(p.preco);

    // A coluna da sua tabela se chama img_url (imagem_url fica como alternativa)
    const foto = p.img_url || p.imagem_url;

    const midia = foto
      ? `<img src="${esc(foto)}" alt="${esc(p.nome)}" loading="lazy" referrerpolicy="no-referrer"
              onerror="this.outerHTML='<div class=&quot;placeholder&quot;>${emojiDoProduto(p)}</div>'">`
      : `<div class="placeholder">${emojiDoProduto(p)}</div>`;

    return `
      <article class="card" style="animation-delay:${i * 60}ms">
        <div class="card-midia">
          ${midia}
          ${p.categoria ? `<span class="selo">${esc(p.categoria)}</span>` : ""}
        </div>
        <div class="card-conteudo">
          <h2>${esc(p.nome)}</h2>
          ${p.descricao ? `<p class="descricao">${esc(p.descricao)}</p>` : ""}
          ${p.cidade ? `<p class="info"><strong>Cidade:</strong> ${esc(p.cidade)}</p>` : ""}
          ${p.condicao ? `<span class="condicao">${esc(p.condicao)}</span>` : ""}
          ${preco ? `<p class="preco">${preco}</p>` : ""}
        </div>
      </article>`;
  }).join("");
}

// ============================================================
// EXECUÇÃO
// ============================================================
carregarProdutos();
