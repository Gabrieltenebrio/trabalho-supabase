// ============================================================
// CONEXÃO COM O SUPABASE
// ============================================================
// Guardamos o endereço do nosso projeto Supabase
const SUPABASE_URL =
"https://nmxftsitxrnifnujtgsc.supabase.co";
// Guardamos a chave pública do projeto
const SUPABASE_ANON_KEY =
"sb_publishable_eNArJyf90Ha9Wkn9l5yd7A_KQ0yrEKw";
// Criamos um cliente para conversar com o Supabase
const supabaseClient = supabase.createClient(
SUPABASE_URL,
SUPABASE_ANON_KEY
);
// ============================================================
// PEGAR UM ELEMENTO DO HTML
// ============================================================
// Procuramos no HTML o elemento que possui:
// id="listaProdutos"
const listaProdutos = document.getElementById("listaProdutos");
// ============================================================
// FUNÇÃO PARA CARREGAR OS PRODUTOS
// ============================================================
// Criamos uma função chamada carregarProdutos
//
// O async indica que essa função fará uma operação
// que depende de uma resposta externa, neste caso,
// o banco de dados.
async function carregarProdutos() {
// Acessamos a tabela produtoV
// e pedimos todas as colunas.
//
// O await faz o JavaScript esperar
// a resposta do Supabase.
const { data, error } = await supabaseClient
.from("produtoV")
.select("*");
// Se ocorreu algum erro...
if (error) {
// Mostramos o erro no console
console.error(
"Erro ao buscar produtos:",
error
);
// Paramos a execução da função
return;
}
// Mostramos os dados recebidos
// no console do navegador.
console.log(data);
// ========================================================
// MOSTRAR OS PRODUTOS NA PÁGINA
// ========================================================
// Para cada produto encontrado...
data.forEach(produto => {
// Adicionamos um novo card dentro
// do elemento listaProdutos.
listaProdutos.innerHTML += `
<div class="card">
<!-- Imagem do produto -->
<img
src="${produto.imagem_url}"
alt="${produto.titulo}"
>
<div class="card-conteudo">
<!-- Nome do produto -->
<h2>
${produto.nome}
</h2>
<!-- Descrição -->
<p class="descricao">
${produto.descricao || ""}
</p>
<!-- Preço -->
<p class="preco">
R$ ${Number(produto.preco)
.toFixed(2)
.replace(".", ",")}
</p>
<!-- Categoria -->
<p class="info">
<strong>Categoria:</strong>
${produto.categoria || ""}
</p>
<!-- Cidade -->
<p class="info">
<strong>Cidade:</strong>
${produto.cidade || ""}
</p>
<!-- Condição do produto -->
<span class="condicao">
${produto.condicao || ""}
</span>
</div>
</div>
`;
});
}
// ============================================================