const express = require('express');
const conexao = require('../conexao');

const router = express.Router();
async function compromissoValido(compromissoId, usuarioId) {

    console.log('ID do compromisso:', compromissoId);
    console.log('Tipo do ID:', typeof compromissoId);
    console.log('ID do usuário:', usuarioId);

    if (compromissoId === null || compromissoId === undefined) {
        return true;
    }

    const [compromissos] = await conexao.query(`
        SELECT id FROM compromissos
        WHERE id = ? AND usuarioId = ?
    `, [compromissoId, usuarioId]);

    console.log('Compromissos encontrados:', compromissos);

    return compromissos.length > 0;
}

// Validar dados
function dadosValidos(titulo, prazo, prioridade) {

    return typeof titulo === 'string'
        && titulo.trim().length > 0
        && titulo.trim().length <= 150
        && typeof prazo === 'string'
        && /^\d{4}-\d{2}-\d{2}$/.test(prazo)
        && ['Baixa', 'Média', 'Alta'].includes(prioridade);
}

// Listar tarefas
router.get('/', async (req, res) => {

    try {

        const [tarefas] = await conexao.query(`
            SELECT
                t.*,
                c.titulo AS nomeCompromisso
            FROM tarefas t
            LEFT JOIN compromissos c
                ON t.compromissoId = c.id
                AND t.usuarioId = c.usuarioId
            WHERE t.usuarioId = ?
            ORDER BY t.concluida, t.prazo
        `, [req.usuario.id]);

        res.json(tarefas.map(t => ({
            ...t,
            concluida: Boolean(t.concluida)
        })));

    } catch (erro) {

        res.status(500).json({
            mensagem: 'Erro ao listar tarefas.'
        });

    }
});

// Cadastrar tarefa
router.post('/', async (req, res) => {

    const {
        titulo,
        prazo,
        prioridade = 'Média',
        compromissoId = null
    } = req.body;

    if (!dadosValidos(titulo, prazo, prioridade)) {

        return res.status(400).json({
            mensagem: 'Preencha os campos corretamente.'
        });

    }

    try {

        if (!await compromissoValido(compromissoId, req.usuario.id)) {

            return res.status(400).json({
                mensagem: 'Compromisso inválido.'
            });

        }

        const [resultado] = await conexao.query(`
            INSERT INTO tarefas
            (
                titulo,
                prazo,
                concluida,
                usuarioId,
                compromissoId,
                prioridade
            )
            VALUES (?, ?, ?, ?, ?, ?)
        `, [
            titulo.trim(),
            prazo,
            false,
            req.usuario.id,
            compromissoId,
            prioridade
        ]);

        res.status(201).json({
            id: resultado.insertId,
            mensagem: 'Tarefa cadastrada com sucesso!'
        });

    } catch (erro) {

        res.status(500).json({
            mensagem: 'Erro ao cadastrar tarefa.'
        });

    }
});

// Editar tarefa
router.put('/:id', async (req, res) => {

    const {
        titulo,
        prazo,
        concluida,
        prioridade,
        compromissoId = null
    } = req.body;

    if (
        !dadosValidos(titulo, prazo, prioridade) ||
        typeof concluida !== 'boolean'
    ) {

        return res.status(400).json({
            mensagem: 'Dados inválidos.'
        });

    }

    try {

        if (!await compromissoValido(compromissoId, req.usuario.id)) {

            return res.status(400).json({
                mensagem: 'Compromisso inválido.'
            });

        }

        const [resultado] = await conexao.query(`
            UPDATE tarefas
            SET titulo = ?,
                prazo = ?,
                concluida = ?,
                compromissoId = ?,
                prioridade = ?
            WHERE id = ? AND usuarioId = ?
        `, [
            titulo.trim(),
            prazo,
            concluida,
            compromissoId,
            prioridade,
            req.params.id,
            req.usuario.id
        ]);

        if (resultado.affectedRows === 0) {

            return res.status(404).json({
                mensagem: 'Tarefa não encontrada.'
            });

        }

        res.json({
            mensagem: 'Tarefa atualizada com sucesso!'
        });

    } catch (erro) {

        res.status(500).json({
            mensagem: 'Erro ao atualizar tarefa.'
        });

    }
});

// Alterar status da tarefa
router.patch('/:id/status', async (req, res) => {

    const { concluida } = req.body;

    if (typeof concluida !== 'boolean') {

        return res.status(400).json({
            mensagem: 'Status inválido.'
        });

    }

    try {

        const [resultado] = await conexao.query(`
            UPDATE tarefas
            SET concluida = ?
            WHERE id = ? AND usuarioId = ?
        `, [
            concluida,
            req.params.id,
            req.usuario.id
        ]);

        if (resultado.affectedRows === 0) {

            return res.status(404).json({
                mensagem: 'Tarefa não encontrada.'
            });

        }

        res.json({
            mensagem: 'Status atualizado!'
        });

    } catch (erro) {

        res.status(500).json({
            mensagem: 'Erro ao alterar status.'
        });

    }
});

// Excluir tarefa
router.delete('/:id', async (req, res) => {

    try {

        const [resultado] = await conexao.query(`
            DELETE FROM tarefas
            WHERE id = ? AND usuarioId = ?
        `, [
            req.params.id,
            req.usuario.id
        ]);

        if (resultado.affectedRows === 0) {

            return res.status(404).json({
                mensagem: 'Tarefa não encontrada.'
            });

        }

        res.json({
            mensagem: 'Tarefa excluída com sucesso!'
        });

    } catch (erro) {

        res.status(500).json({
            mensagem: 'Erro ao excluir tarefa.'
        });

    }
});

module.exports = router;