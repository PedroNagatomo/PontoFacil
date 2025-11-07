const { AbsenceRequest, User } = require('../models');
const { Op } = require('sequelize');

const absenceController = {
  // Criar nova solicitação de ausência
  async createRequest(req, res) {
    try {
      const { type, startDate, endDate, reason, document } = req.body;
      const userId = req.user.id;

      // Validar datas
      const start = new Date(startDate);
      const end = new Date(endDate);
      
      if (start > end) {
        return res.status(400).json({ error: 'Data final não pode ser anterior à data inicial' });
      }

      // Verificar se já existe solicitação para o mesmo período
      const existingRequest = await AbsenceRequest.findOne({
        where: {
          userId,
          [Op.or]: [
            {
              startDate: { [Op.between]: [startDate, endDate] }
            },
            {
              endDate: { [Op.between]: [startDate, endDate] }
            }
          ],
          status: { [Op.in]: ['pending', 'approved'] }
        }
      });

      if (existingRequest) {
        return res.status(400).json({ 
          error: 'Já existe uma solicitação para este período' 
        });
      }

      // Criar solicitação
      const absenceRequest = await AbsenceRequest.create({
        userId,
        type,
        startDate,
        endDate,
        reason,
        document,
        status: 'pending'
      });

      // Carregar dados do usuário para a resposta
      const requestWithUser = await AbsenceRequest.findByPk(absenceRequest.id, {
        include: [{
          model: User,
          attributes: ['name', 'email'],
          as: 'user'
        }]
      });

      res.status(201).json({
        message: 'Solicitação de ausência criada com sucesso!',
        request: requestWithUser
      });

    } catch (error) {
      console.error('Erro ao criar solicitação de ausência:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  },

  // Listar solicitações do usuário
  async getUserRequests(req, res) {
    try {
      const userId = req.user.id;
      const { status } = req.query;

      let whereClause = { userId };
      
      if (status && status !== 'all') {
        whereClause.status = status;
      }

      const requests = await AbsenceRequest.findAll({
        where: whereClause,
        order: [['createdAt', 'DESC']],
        include: [{
          model: User,
          attributes: ['name', 'email'],
          as: 'user'
        }]
      });

      res.json({ requests });
    } catch (error) {
      console.error('Erro ao buscar solicitações:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  },

  // Listar todas as solicitações (admin)
  async getAllRequests(req, res) {
    try {
      const { status, userId } = req.query;

      let whereClause = {};
      
      if (status && status !== 'all') {
        whereClause.status = status;
      }

      if (userId) {
        whereClause.userId = userId;
      }

      const requests = await AbsenceRequest.findAll({
        where: whereClause,
        order: [['createdAt', 'DESC']],
        include: [
          {
            model: User,
            attributes: ['id', 'name', 'email'],
            as: 'user'
          },
          {
            model: User,
            attributes: ['name'],
            as: 'approver'
          }
        ]
      });

      res.json({ requests });
    } catch (error) {
      console.error('Erro ao buscar todas as solicitações:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  },

  // Aprovar/recusar solicitação (admin)
  async updateRequestStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, adminNotes } = req.body;
      const adminId = req.user.id;

      if (!['approved', 'rejected'].includes(status)) {
        return res.status(400).json({ error: 'Status inválido' });
      }

      const request = await AbsenceRequest.findByPk(id);
      if (!request) {
        return res.status(404).json({ error: 'Solicitação não encontrada' });
      }

      if (request.status !== 'pending') {
        return res.status(400).json({ error: 'Solicitação já foi processada' });
      }

      await request.update({
        status,
        adminNotes,
        approvedAt: new Date(),
        approvedBy: adminId
      });

      // Carregar dados atualizados
      const updatedRequest = await AbsenceRequest.findByPk(id, {
        include: [
          {
            model: User,
            attributes: ['id', 'name', 'email'],
            as: 'user'
          },
          {
            model: User,
            attributes: ['name'],
            as: 'approver'
          }
        ]
      });

      res.json({
        message: `Solicitação ${status === 'approved' ? 'aprovada' : 'recusada'} com sucesso!`,
        request: updatedRequest
      });

    } catch (error) {
      console.error('Erro ao atualizar status da solicitação:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  },

  // Estatísticas de solicitações
  async getRequestStats(req, res) {
    try {
      const totalRequests = await AbsenceRequest.count();
      const pendingRequests = await AbsenceRequest.count({ 
        where: { status: 'pending' } 
      });
      const approvedRequests = await AbsenceRequest.count({ 
        where: { status: 'approved' } 
      });
      const rejectedRequests = await AbsenceRequest.count({ 
        where: { status: 'rejected' } 
      });

      // Solicitações por tipo
      const requestsByType = await AbsenceRequest.findAll({
        attributes: [
          'type',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: ['type']
      });

      res.json({
        stats: {
          totalRequests,
          pendingRequests,
          approvedRequests,
          rejectedRequests,
          requestsByType
        }
      });
    } catch (error) {
      console.error('Erro ao buscar estatísticas de solicitações:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  },

  // Deletar solicitação (apenas se estiver pendente)
  async deleteRequest(req, res) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const request = await AbsenceRequest.findByPk(id);
      if (!request) {
        return res.status(404).json({ error: 'Solicitação não encontrada' });
      }

      // Verificar se o usuário é o dono da solicitação ou admin
      if (request.userId !== userId && req.user.role !== 'admin') {
        return res.status(403).json({ error: 'Acesso negado' });
      }

      // Apenas solicitações pendentes podem ser deletadas
      if (request.status !== 'pending') {
        return res.status(400).json({ error: 'Apenas solicitações pendentes podem ser deletadas' });
      }

      await request.destroy();

      res.json({ message: 'Solicitação deletada com sucesso!' });

    } catch (error) {
      console.error('Erro ao deletar solicitação:', error);
      res.status(500).json({ error: 'Erro interno do servidor' });
    }
  }
};

// CORREÇÃO: Exportar como module.exports
module.exports = absenceController;