const express = require('express');
const conexao = require('../conexao');

const router = express.Router();

// Consultar usuário conectado
router.get('/', (req, res) => {

    res.json([req.usuario]);

});

// Atualizar perfil
router.put('/:id', async (req, res) => {

    const { nome, email } = req.body;

    if (Number(req.params.id) !== req.usuario.id) {
        return res.status(403).json({
            mensagem: 'Acesso não permitido.'
        });
    }

    if (
        typeof nome !== 'string' ||
        typeof email !== 'string' ||
        !nome.trim() ||
        nome.trim().length > 100 ||
        email.trim().length > 150 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
        return res.status(400).json({
            mensagem: 'Informe um nome e e-mail válidos.'
        });
    }

    try {

        await conexao.query(`
            UPDATE usuarios
            SET nome = ?, email = ?
            WHERE id = ?
        `, [
            nome.trim(),
            email.trim().toLowerCase(),
            req.usuario.id
        ]);

        res.json({
            mensagem: 'Perfil atualizado com sucesso!'
        });

    } catch (erro) {

        if (erro.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                mensagem: 'Este e-mail já está em uso.'
            });
        }

        res.status(500).json({
            mensagem: 'Erro ao atualizar perfil.'
        });
    }
});

// Excluir a própria conta
router.delete('/:id', async (req, res) => {

    if (Number(req.params.id) !== req.usuario.id) {
        return res.status(403).json({
            mensagem: 'Acesso não permitido.'
        });
    }

    try {

        await conexao.query(
            'DELETE FROM usuarios WHERE id = ?',
            [req.usuario.id]
        );

        res.json({
            mensagem: 'Conta excluída com sucesso!'
        });

    } catch (erro) {

        if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                mensagem: 'Exclua suas tarefas, compromissos e categorias primeiro.'
            });
        }

        res.status(500).json({
            mensagem: 'Erro ao excluir conta.'
        });
    }
});

module.exports = router;