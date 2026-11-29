const jwt = require('jsonwebtoken');
const conexao = require('../conexao');

async function autenticacao(req, res, next) {

    const autorizacao = req.headers.authorization;

    if (!autorizacao || !autorizacao.startsWith('Bearer ')) {

        return res.status(401).json({
            mensagem: 'Você precisa entrar na sua conta.'
        });

    }

    const token = autorizacao.split(' ')[1];

    let dados;

    try {

        dados = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ['HS256'] }
        );

    } catch (erro) {

        return res.status(401).json({
            mensagem: 'Sessão inválida ou expirada.'
        });

    }

    try {

        const [usuarios] = await conexao.query(`
            SELECT id, nome, email
            FROM usuarios
            WHERE id = ?
        `, [dados.id]);

        if (usuarios.length === 0) {

            return res.status(401).json({
                mensagem: 'Usuário não encontrado.'
            });

        }

        req.usuario = usuarios[0];

        next();

    } catch (erro) {

        res.status(500).json({
            mensagem: 'Erro ao verificar a sessão.'
        });

    }

}

module.exports = autenticacao;