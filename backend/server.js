const express = require('express');
const cors = require('cors');
const path = require('path');

require('dotenv').config();

const conexao = require('./conexao');
const autenticacao = require('./middlewares/autenticacao');

const rotasAuth = require('./rotas/auth');
const rotasUsuarios = require('./rotas/usuarios');
const rotasCategorias = require('./rotas/categorias');
const rotasCompromissos = require('./rotas/compromissos');
const rotasTarefas = require('./rotas/tarefas');

const app = express();
const PORTA = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/api/status', (req, res) => {

    res.json({
        sistema: 'Lembre',
        status: 'Online'
    });

});

app.get('/api/banco', async (req, res) => {

    try {

        await conexao.query('SELECT 1');

        res.json({
            mensagem: 'Banco de dados conectado!',
            banco: 'lembre',
            status: 'Online'
        });

    } catch (erro) {

        res.status(500).json({
            mensagem: 'Erro ao conectar ao banco de dados.'
        });

    }

});

app.use('/api/auth', rotasAuth);
app.use('/api/usuarios', autenticacao, rotasUsuarios);
app.use('/api/categorias', autenticacao, rotasCategorias);
app.use('/api/compromissos', autenticacao, rotasCompromissos);
app.use('/api/tarefas', autenticacao, rotasTarefas);

app.get('/api/dashboard', autenticacao, async (req, res) => {

    try {

        const usuarioId = req.usuario.id;

        const [compromissos] = await conexao.query(
            'SELECT COUNT(*) AS total FROM compromissos WHERE usuarioId = ?',
            [usuarioId]
        );

        const [pendentes] = await conexao.query(
            'SELECT COUNT(*) AS total FROM tarefas WHERE concluida = FALSE AND usuarioId = ?',
            [usuarioId]
        );

        const [concluidas] = await conexao.query(
            'SELECT COUNT(*) AS total FROM tarefas WHERE concluida = TRUE AND usuarioId = ?',
            [usuarioId]
        );

        res.json({
            totalCompromissos: compromissos[0].total,
            tarefasPendentes: pendentes[0].total,
            tarefasConcluidas: concluidas[0].total
        });

    } catch (erro) {

        res.status(500).json({
            mensagem: 'Erro ao carregar o dashboard.'
        });

    }

});

app.use('/api', (req, res) => {

    res.status(404).json({
        mensagem: 'Rota não encontrada.'
    });

});

const pastaFrontend = path.join(
    __dirname,
    '../frontend/dist/frontend/browser'
);

app.use(express.static(pastaFrontend));

app.get(/.*/, (req, res) => {

    res.sendFile(
        path.join(pastaFrontend, 'index.html')
    );

});

app.listen(PORTA, '0.0.0.0', () => {

    console.log('Servidor Lembre iniciado');
    console.log(`Porta: ${PORTA}`);
    console.log('API CRUD disponível');
    console.log('Rotas protegidas por autenticação');
    console.log('Frontend integrado ao backend');

});