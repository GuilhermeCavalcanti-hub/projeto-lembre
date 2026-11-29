const express = require('express');
const conexao = require('../conexao');

const router = express.Router();

function dadosValidos(nome, cor) {

    return typeof nome === 'string'
        && nome.trim().length > 0
        && nome.trim().length <= 100
        && typeof cor === 'string'
        && /^#[0-9a-fA-F]{6}$/.test(cor);

}


router.get('/', async (req, res) => {

    try {

        const [categorias] = await conexao.query(`
            SELECT * FROM categorias
            WHERE usuarioId = ?
            ORDER BY nome
        `, [req.usuario.id]);

        res.json(categorias);

    } catch (erro) {

        res.status(500).json({
            mensagem: 'Erro ao listar categorias.'
        });

    }
});


router.post('/', async (req, res) => {

    const { nome, cor } = req.body;

    if (!dadosValidos(nome, cor)) {
        return res.status(400).json({
            mensagem: 'Informe um nome e uma cor válida.'
        });
    }

    try {

        const [resultado] = await conexao.query(`
            INSERT INTO categorias
            (nome, cor, usuarioId)
            VALUES (?, ?, ?)
        `, [
            nome.trim(),
            cor,
            req.usuario.id
        ]);

        res.status(201).json({
            id: resultado.insertId,
            mensagem: 'Categoria cadastrada!'
        });

    } catch (erro) {

        res.status(500).json({
            mensagem: 'Erro ao cadastrar categoria.'
        });

    }
});


router.put('/:id', async (req, res) => {

    const { nome, cor } = req.body;

    if (!dadosValidos(nome, cor)) {
        return res.status(400).json({
            mensagem: 'Dados inválidos.'
        });
    }

    try {

        const [resultado] = await conexao.query(`
            UPDATE categorias
            SET nome = ?, cor = ?
            WHERE id = ? AND usuarioId = ?
        `, [
            nome.trim(),
            cor,
            req.params.id,
            req.usuario.id
        ]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Categoria não encontrada.'
            });
        }

        res.json({
            mensagem: 'Categoria atualizada!'
        });

    } catch (erro) {

        res.status(500).json({
            mensagem: 'Erro ao atualizar categoria.'
        });

    }
});


router.delete('/:id', async (req, res) => {

    try {

        const [resultado] = await conexao.query(`
            DELETE FROM categorias
            WHERE id = ? AND usuarioId = ?
        `, [
            req.params.id,
            req.usuario.id
        ]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Categoria não encontrada.'
            });
        }

        res.json({
            mensagem: 'Categoria excluída!'
        });

    } catch (erro) {

        if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                mensagem: 'Esta categoria possui compromissos vinculados.'
            });
        }

        res.status(500).json({
            mensagem: 'Erro ao excluir categoria.'
        });

    }
});

module.exports = router;