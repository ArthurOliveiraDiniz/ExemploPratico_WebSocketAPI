
const usuario = document.getElementById("usuario");
const conectar = document.getElementById("conectar");
const status = document.getElementById("status");

const mensagens = document.getElementById("mensagens");
const formulario = document.getElementById("formulario");
const texto = document.getElementById("texto");
const enviar = document.getElementById("enviar");

let socket = null;

// Conecta ao servidor
conectar.addEventListener("click", () => {

    const nome = usuario.value.trim();

    if (nome === "") {
        alert("Digite seu nome antes de conectar!");
        return;
    }

    // Cria uma nova conexão WebSocket
    const protocolo = location.protocol === "https:" ? "wss:" : "ws:";

    socket = new WebSocket(
        `${protocolo}//${location.host}`
    );

    status.textContent = "Conectando...";

    // Quando a conexão for estabelecida
    socket.onopen = () => {

        status.textContent = "Conectado ao chat!";
        status.style.color = "green";

        usuario.disabled = true;
        conectar.disabled = true;

        texto.disabled = false;
        enviar.disabled = false;

        texto.focus();
    };

    // Quando receber uma mensagem do servidor
    socket.onmessage = (evento) => {

        const dados = JSON.parse(evento.data);

        // Remove o aviso inicial
        const aviso = mensagens.querySelector(".aviso");

        if (aviso) {
            aviso.remove();
        }

        // Cria o balão da mensagem
        const balao = document.createElement("div");
        balao.className = "balao";

        const nome = document.createElement("div");
        nome.className = "nome";
        nome.textContent = dados.usuario;

        const conteudo = document.createElement("div");
        conteudo.className = "conteudo";
        conteudo.textContent = dados.texto;

        const horario = document.createElement("span");
        horario.className = "horario";
        horario.textContent = dados.horario;

        balao.appendChild(nome);
        balao.appendChild(conteudo);
        balao.appendChild(horario);

        mensagens.appendChild(balao);

        // Rola até a mensagem mais recente
        mensagens.scrollTop = mensagens.scrollHeight;
    };

    // Quando ocorrer um erro
    socket.onerror = () => {
        status.textContent = "Erro na conexão!";
        status.style.color = "red";
    };

    // Quando a conexão for encerrada
    socket.onclose = () => {

        status.textContent = "Desconectado";
        status.style.color = "red";

        usuario.disabled = false;
        conectar.disabled = false;

        texto.disabled = true;
        enviar.disabled = true;

        socket = null;
    };

});

// Envia uma mensagem
formulario.addEventListener("submit", (evento) => {

    evento.preventDefault();

    const mensagem = texto.value.trim();

    if (
        mensagem === "" ||
        !socket ||
        socket.readyState !== WebSocket.OPEN
    ) {
        return;
    }

    // Transforma os dados em JSON
    const dados = {
        usuario: usuario.value.trim(),
        texto: mensagem
    };

    // Envia a mensagem pelo WebSocket
    socket.send(JSON.stringify(dados));

    texto.value = "";
    texto.focus();

});
