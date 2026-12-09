
const express = require("express");
const http = require("http");
const WebSocket = require("ws");

const app = express();
const servidor = http.createServer(app);

const wss = new WebSocket.Server({
    server: servidor
});

// Disponibiliza os arquivos da pasta public
app.use(express.static("public"));

// Quando um usuário se conecta
wss.on("connection", (socket) => {

    console.log("Novo usuário conectado!");

    // Recebe mensagens dos usuários
    socket.on("message", (dados) => {

        try {
            const mensagem = JSON.parse(dados.toString());

            // Verifica os dados recebidos
            if (
                typeof mensagem.usuario !== "string" ||
                typeof mensagem.texto !== "string"
            ) {
                return;
            }

            const usuario = mensagem.usuario.trim().slice(0, 20);
            const texto = mensagem.texto.trim().slice(0, 500);

            if (!usuario || !texto) {
                return;
            }

            // Monta a mensagem
            const mensagemEnviada = JSON.stringify({
                usuario: usuario,
                texto: texto,
                horario: new Date().toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit"
                })
            });

            // Distribui para todos os usuários conectados
            wss.clients.forEach((cliente) => {

                if (cliente.readyState === WebSocket.OPEN) {
                    cliente.send(mensagemEnviada);
                }

            });

        } catch (erro) {
            console.log("Mensagem inválida recebida.");
        }

    });

    // Quando o usuário desconecta
    socket.on("close", () => {
        console.log("Um usuário desconectou.");
    });

    // Quando ocorre algum erro
    socket.on("error", (erro) => {
        console.log("Erro WebSocket:", erro.message);
    });

});

// Inicia o servidor
const PORTA = process.env.PORT || 3000;

servidor.listen(PORTA, () => {
    console.log(`Servidor funcionando em http://localhost:${PORTA}`);
});
