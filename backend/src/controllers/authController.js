const jwt = require('jsonwebtoken');
const {User} = require('../models');

const generateToken = (userId) => {
    return jwt.sign({userId}, process.env.JWT_SECRET, {expiresIn: '7d'});
};

const authController = {
    async register(req, res){
        try{
            const {name, email, password, role = 'employee'} = req.body;
            
            const existingUser = await User.findOne({where: {email}});
            if (existingUser){
                return res.status(400).json({error:'Email ja cadastrado'});
            }

            const user = await User.create({
                name,
                email,
                password,
                role
            });

            const token = generateToken(user.id);

            res.status(201).json({
                message: 'Usuario criado com sucesso',
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                },
                token
            });
        } catch (error){
            res.status(500).json({error: 'Erro interno do servidor'});
        }
    },

    async login(req, res){
        try{
            const {email, password} = req.body;

            const user = await User.findOne({where: {email}});
            if (!user){
                return res.status(401).json({error: 'Credenciais invalidas'});
            }

            const isPasswordValid = await user.checkPassword(password);
            if (!isPasswordValid){
                return res.status(401).json({error: 'Credenciais invalidas'});
            }

            if (!user.isActive){
                return res.status(401).json({error: 'Usuario inativo'});
            }

            const token = generateToken(user.id);

            res.json({
                message: 'Login realizado com sucesso !',
                user:{
                    id: user.id,
                    name: user.name,
                    email: user.email,
                    role: user.role
                },
                token
            });
        } catch (error){
            res.status(500).json({error: 'Erro interno do servidor'});
        }
    },

    async getProfile(req, res){
        try{
            res.json({
                user: req.user
            });
        } catch(error){
            res.status(500).json({error: 'Erro interno do servidor'});
        }
    }
};

module.exports = authController;