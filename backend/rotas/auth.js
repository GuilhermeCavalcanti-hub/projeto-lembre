const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { rateLimit } = require('express-rate-limit');
const conexao = require('../conexao');

const router = express.Router();

const limiteTentativas = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        mensagem: 'Muitas tentativas. Tente novamente mais tarde.'
    }
});

// CADASTRO

router.post('/cadastro', limiteTentativas, async (req, res) => {

    const { nome, email, senha } = req.body;

    if (
        typeof nome !== 'string' ||
        typeof email !== 'string' ||
        typeof senha !== 'string' ||
        !nome.trim() ||
        nome.trim().length > 100 ||
        email.trim().length > 150 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
        senha.length < 8 ||
        Buffer.byteLength(senha, 'utf8') > 72
    ) {

        return res.status(400).json({
            mensagem: 'Informe dados válidos e uma senha de pelo menos 8 caracteres.'
        });

    }

    try {

        const senhaProtegida = await bcrypt.hash(senha, 12);

        const [resultado] = await conexao.query(`
            INSERT INTO usuarios (nome, email, senha)
            VALUES (?, ?, ?)
        `, [
            nome.trim(),
            email.trim().toLowerCase(),
            senhaProtegida
        ]);

        res.status(201).json({
            id: resultado.insertId,
            mensagem: 'Conta criada com sucesso!'
        });

    } catch (erro) {

        if (erro.code === 'ER_DUP_ENTRY') {

            return res.status(409).json({
                mensagem: 'Este e-mail já está cadastrado.'
            });

        }

        console.error('Erro no cadastro:', erro.code);

        res.status(500).json({
            mensagem: 'Erro ao criar conta.'
        });

    }

});

// LOGIN

router.post('/login', limiteTentativas, async (req, res) => {

    const { email, senha } = req.body;

    if (
        typeof email !== 'string' ||
        typeof senha !== 'string' ||
        !email.trim() ||
        !senha ||
        Buffer.byteLength(senha, 'utf8') > 72
    ) {

        return res.status(400).json({
            mensagem: 'Informe o e-mail e a senha.'
        });

    }

    try {

        const [usuarios] = await conexao.query(`
            SELECT id, nome, email, senha
            FROM usuarios
            WHERE email = ?
        `, [email.trim().toLowerCase()]);

        const usuario = usuarios[0];

        if (!usuario || !usuario.senha) {

            return res.status(401).json({
                mensagem: 'E-mail ou senha incorretos.'
            });

        }

        const senhaCorreta = await bcrypt.compare(
            senha,
            usuario.senha
        );

        if (!senhaCorreta) {

            return res.status(401).json({
                mensagem: 'E-mail ou senha incorretos.'
            });

        }

        const token = jwt.sign(
            { id: usuario.id },
            process.env.JWT_SECRET,
            {
                algorithm: 'HS256',
                expiresIn: '2h'
            }
        );

        res.json({
            mensagem: 'Login realizado com sucesso!',
            token,
            usuario: {
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email
            }
        });

    } catch (erro) {

        console.error('Erro no login:', erro.message);

        res.status(500).json({
            mensagem: 'Erro ao realizar login.'
        });

    }

});

module.exports = router;