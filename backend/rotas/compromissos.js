const express = require('express');
const conexao = require('../conexao');

const router = express.Router();

// Verificar se a categoria pertence ao usuário
async function categoriaValida(categoriaId, usuarioId) {

    const [categorias] = await conexao.query(`
        SELECT id FROM categorias
        WHERE id = ? AND usuarioId = ?
    `, [categoriaId, usuarioId]);

    return categorias.length > 0;
}

// Validar dados do compromisso
function dadosValidos(titulo, data, horario, categoriaId) {

    return typeof titulo === 'string'
        && titulo.trim().length > 0
        && titulo.trim().length <= 150
        && typeof data === 'string'
        && /^\d{4}-\d{2}-\d{2}$/.test(data)
        && typeof horario === 'string'
        && /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(horario)
        && Number.isInteger(Number(categoriaId))
        && Number(categoriaId) > 0;
}

// Listar compromissos do usuário conectado
router.get('/', async (req, res) => {

    try {

        const [compromissos] = await conexao.query(`
            SELECT
                compromissos.*,
                categorias.nome AS nomeCategoria,
                categorias.cor AS corCategoria
            FROM compromissos
            INNER JOIN categorias
                ON compromissos.categoriaId = categorias.id
                AND compromissos.usuarioId = categorias.usuarioId
            WHERE compromissos.usuarioId = ?
            ORDER BY compromissos.data, compromissos.horario
        `, [req.usuario.id]);

        res.json(compromissos.map(compromisso => ({
            ...compromisso,
            horario: compromisso.horario.slice(0, 5)
        })));

    } catch (erro) {

        console.error(erro);

        res.status(500).json({
            mensagem: 'Erro ao listar compromissos.'
        });

    }

});

// Cadastrar compromisso
router.post('/', async (req, res) => {

    try {

        const {
            titulo,
            descricao,
            data,
            horario,
            categoriaId
        } = req.body;

        const usuarioId = req.usuario.id;

        if (!dadosValidos(titulo, data, horario, categoriaId)) {

            return res.status(400).json({
                mensagem: 'Preencha os campos corretamente.'
            });

        }

        if (!await categoriaValida(categoriaId, usuarioId)) {

            return res.status(400).json({
                mensagem: 'Categoria inválida.'
            });

        }

        const [resultado] = await conexao.query(`
            INSERT INTO compromissos
            (
                titulo,
                descricao,
                data,
                horario,
                categoriaId,
                usuarioId
            )
            VALUES (?, ?, ?, ?, ?, ?)
        `, [
            titulo.trim(),
            descricao || '',
            data,
            horario,
            categoriaId,
            usuarioId
        ]);

        res.status(201).json({
            id: resultado.insertId,
            mensagem: 'Compromisso cadastrado com sucesso!'
        });

    } catch (erro) {

        console.error(erro);

        res.status(500).json({
            mensagem: 'Erro ao cadastrar compromisso.'
        });

    }

});

// Editar compromisso
router.put('/:id', async (req, res) => {

    try {

        const {
            titulo,
            descricao,
            data,
            horario,
            categoriaId
        } = req.body;

        const usuarioId = req.usuario.id;

        if (!dadosValidos(titulo, data, horario, categoriaId)) {

            return res.status(400).json({
                mensagem: 'Preencha os campos corretamente.'
            });

        }

        if (!await categoriaValida(categoriaId, usuarioId)) {

            return res.status(400).json({
                mensagem: 'Categoria inválida.'
            });

        }

        const [resultado] = await conexao.query(`
            UPDATE compromissos
            SET titulo = ?,
                descricao = ?,
                data = ?,
                horario = ?,
                categoriaId = ?
            WHERE id = ? AND usuarioId = ?
        `, [
            titulo.trim(),
            descricao || '',
            data,
            horario,
            categoriaId,
            req.params.id,
            usuarioId
        ]);

        if (resultado.affectedRows === 0) {

            return res.status(404).json({
                mensagem: 'Compromisso não encontrado.'
            });

        }

        res.json({
            mensagem: 'Compromisso atualizado com sucesso!'
        });

    } catch (erro) {

        console.error(erro);

        res.status(500).json({
            mensagem: 'Erro ao atualizar compromisso.'
        });

    }

});

// Excluir compromisso
router.delete('/:id', async (req, res) => {

    try {

        const [resultado] = await conexao.query(`
            DELETE FROM compromissos
            WHERE id = ? AND usuarioId = ?
        `, [
            req.params.id,
            req.usuario.id
        ]);

        if (resultado.affectedRows === 0) {

            return res.status(404).json({
                mensagem: 'Compromisso não encontrado.'
            });

        }

        res.json({
            mensagem: 'Compromisso excluído com sucesso!'
        });

    } catch (erro) {

        console.error(erro);

        res.status(500).json({
            mensagem: 'Erro ao excluir compromisso.'
        });

    }

});

router.patch('/:id/status', async (req, res) => {

    try {

        const { concluido } = req.body;

        if (typeof concluido !== 'boolean') {

            return res.status(400).json({
                mensagem: 'Status inválido.'
            });

        }

        const [resultado] = await conexao.query(`
            UPDATE compromissos
            SET dataConclusao = CASE
                    WHEN ? = 1 THEN COALESCE(dataConclusao, UTC_TIMESTAMP())
                    ELSE NULL
                END,
                concluido = ?
            WHERE id = ? AND usuarioId = ?
        `, [
            concluido,
            concluido,
            req.params.id,
            req.usuario.id
        ]);

        if (resultado.affectedRows === 0) {

            return res.status(404).json({
                mensagem: 'Compromisso não encontrado.'
            });

        }

        res.json({
            mensagem: concluido
                ? 'Compromisso concluído com sucesso!'
                : 'Compromisso reaberto com sucesso!'
        });

    } catch (erro) {

        console.error(erro);

        res.status(500).json({
            mensagem: 'Erro ao alterar status do compromisso.'
        });

    }

});

module.exports = router;