const SUPABASE_URL = "https://jreivijqxlmnhplsbxgv.supabase.co";
const SUPABASE_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const loginPage = document.getElementById('loginPage');
const appPage = document.getElementById('appPage');
const email = document.getElementById('email');
const senha = document.getElementById('senha');
const entrarBtn = document.getElementById('entrarBtn');
const cadastroLink = document.getElementById('cadastroLink');
let modoCadastro = false;

cadastroLink.onclick = e => {
  e.preventDefault();
  modoCadastro = !modoCadastro;
  entrarBtn.textContent = modoCadastro ? 'Cadastrar' : 'Entrar';
  cadastroLink.textContent = modoCadastro ? 'Voltar ao login' : 'Cadastre-se';
};

entrarBtn.onclick = async () => {
  if (modoCadastro) await supabaseClient.auth.signUp({ email: email.value, password: senha.value });
  else await supabaseClient.auth.signInWithPassword({ email: email.value, password: senha.value });
};

supabaseClient.auth.onAuthStateChange((_event, session) => {
  if (session) {
    loginPage.classList.add('hidden');
    appPage.classList.remove('hidden');
    carregarTudo();
  } else {
    loginPage.classList.remove('hidden');
    appPage.classList.add('hidden');
  }
});

document.getElementById('logoutBtn').onclick = () => supabaseClient.auth.signOut();

async function carregarTudo() {
  await carregarClientes();
  await carregarContas();
  await carregarViagens();
}

async function carregarClientes() {
  const { data } = await supabaseClient.from('clientes').select('*');
  const tabela = document.querySelector('#tabelaClientes tbody');
  const select = document.getElementById('viaCliente');
  tabela.innerHTML = ''; select.innerHTML = '';
  data?.forEach(c => {
    tabela.innerHTML += `<tr><td>${c.nome}</td><td>${c.contato}</td></tr>`;
    select.innerHTML += `<option value="${c.id}">${c.nome}</option>`;
  });
}

async function carregarContas() {
  const { data } = await supabaseClient.from('contas').select('*');
  const tabela = document.querySelector('#tabelaContas tbody');
  const select = document.getElementById('viaConta');
  tabela.innerHTML = ''; select.innerHTML = '';
  data?.forEach(c => {
    tabela.innerHTML += `<tr><td>${c.programa}</td><td>${c.numero}</td><td>${c.saldo}</td></tr>`;
    select.innerHTML += `<option value="${c.id}">${c.programa}</option>`;
  });
}

async function carregarViagens() {
  const { data } = await supabaseClient.from('viagens').select('*');
  const tabela = document.querySelector('#tabelaViagens tbody');
  tabela.innerHTML = '';
  data?.forEach(v => {
    const lucro = v.venda - v.custo;
    tabela.innerHTML += `<tr><td>${v.destino}</td><td>R$ ${lucro.toFixed(2)}</td></tr>`;
  });
}

document.getElementById('formClientes').onsubmit = async e => {
  e.preventDefault();
  const user = (await supabaseClient.auth.getUser()).data.user;
  await supabaseClient.from('clientes').insert({ nome: cliNome.value, contato: cliContato.value, user_id: user.id });
  cliNome.value = cliContato.value = '';
  carregarClientes();
};

document.getElementById('formContas').onsubmit = async e => {
  e.preventDefault();
  const user = (await supabaseClient.auth.getUser()).data.user;
  await supabaseClient.from('contas').insert({ programa: contaPrograma.value, numero: contaNumero.value, saldo: contaSaldo.value, user_id: user.id });
  contaPrograma.value = contaNumero.value = contaSaldo.value = '';
  carregarContas();
};

document.getElementById('formViagens').onsubmit = async e => {
  e.preventDefault();
  const user = (await supabaseClient.auth.getUser()).data.user;
  await supabaseClient.from('viagens').insert({
    cliente_id: viaCliente.value,
    conta_id: viaConta.value,
    destino: viaDestino.value,
    custo: viaCusto.value,
    venda: viaVenda.value,
    user_id: user.id
  });
  viaDestino.value = viaCusto.value = viaVenda.value = '';
  carregarViagens();
};

document.querySelectorAll('.tab').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('section').forEach(sec => sec.classList.add('hidden'));
    btn.classList.add('active');
    document.getElementById(btn.dataset.tab).classList.remove('hidden');
  };
});