const { User, TimeRecord } = require('../models');
const { Op } = require('sequelize');

const userController = {
  // Listar todos os usuários (apenas admin)
  async getAllUsers(req, res) {
    try {
      const users = await User.findAll({
        attributes: { exclude: ['password'] },
        order: [['name', 'ASC']]
      });

      res.json({ users });
    } catch (error) {
      console.error('Erro ao buscar usuários:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  },

  // Criar novo usuário (apenas admin)
  async createUser(req, res) {
    try {
      const { name, email, password, role } = req.body;

      // Verificar se usuário já existe
      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(400).json({ error: 'Email já cadastrado' });
      }

      // Criar usuário
      const user = await User.create({
        name,
        email,
        password,
        role: role || 'employee'
      });

      res.status(201).json({
        message: 'Usuário criado com sucesso!',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          isActive: user.isActive
        }
      });
    } catch (error) {
      console.error('Erro ao criar usuário:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  },

  // Atualizar usuário
  async updateUser(req, res) {
    try {
      const { id } = req.params;
      const { name, email, role, isActive } = req.body;

      const user = await User.findByPk(id);
      if (!user) {
        return res.status(404).json({ error: 'Usuário não encontrado' });
      }

      // Verificar se email já existe (para outro usuário)
      if (email && email !== user.email) {
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
          return res.status(400).json({ error: 'Email já cadastrado' });
        }
      }

      await user.update({
        name: name || user.name,
        email: email || user.email,
        role: role || user.role,
        isActive: isActive !== undefined ? isActive : user.isActive
      });

      res.json({
        message: 'Usuário atualizado com sucesso!',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          isActive: user.isActive
        }
      });
    } catch (error) {
      console.error('Erro ao atualizar usuário:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  },

  // Obter estatísticas do sistema
  async getSystemStats(req, res) {
    try {
      // Total de usuários
      const totalUsers = await User.count();
      const activeUsers = await User.count({ where: { isActive: true } });

      // Registros de hoje
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const todayRecords = await TimeRecord.count({
        where: {
          timestamp: {
            [Op.between]: [today, tomorrow]
          }
        }
      });

      // Registros da última semana
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

      const lastWeekRecords = await TimeRecord.count({
        where: {
          timestamp: {
            [Op.gte]: oneWeekAgo
          }
        }
      });

      // Usuários que registraram ponto hoje
      const usersWithRecordsToday = await TimeRecord.count({
        where: {
          timestamp: {
            [Op.between]: [today, tomorrow]
          }
        },
        distinct: true,
        col: 'userId'
      });

      res.json({
        stats: {
          totalUsers,
          activeUsers,
          todayRecords,
          lastWeekRecords,
          usersWithRecordsToday,
          systemStatus: 'online'
        }
      });
    } catch (error) {
      console.error('Erro ao buscar estatísticas:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  },

  // Obter registros de um usuário específico (admin)
  async getUserRecords(req, res) {
    try {
      const { userId } = req.params;
      const { startDate, endDate } = req.query;

      let whereClause = { userId };

      if (startDate && endDate) {
        whereClause.timestamp = {
          [Op.between]: [new Date(startDate), new Date(endDate)]
        };
      } else {
        // Últimos 7 dias por padrão
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        whereClause.timestamp = {
          [Op.gte]: oneWeekAgo
        };
      }

      const records = await TimeRecord.findAll({
        where: whereClause,
        order: [['timestamp', 'DESC']],
        include: [{
          model: User,
          attributes: ['id', 'name', 'email'],
          as: 'user'
        }]
      });

      res.json({ records });
    } catch (error) {
      console.error('Erro ao buscar registros do usuário:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }
};

module.exports = userController;