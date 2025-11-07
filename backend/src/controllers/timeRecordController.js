const { TimeRecord, User, sequelize } = require('../models');
const { Op } = require('sequelize');

const timeRecordController = {
  async registerTime(req, res) {
    const t = await sequelize.transaction();
    
    try {
      const { type, notes } = req.body;
      const userId = req.user.id;

      console.log('📝 Tentando registrar ponto:', { userId, type, notes });

      // Validar tipo
      const validTypes = ['entry', 'lunch_start', 'lunch_end', 'exit'];
      if (!validTypes.includes(type)) {
        await t.rollback();
        return res.status(400).json({ error: 'Tipo de registro inválido' });
      }

      // Buscar último registro do usuário no mesmo dia
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const lastRecord = await TimeRecord.findOne({
        where: {
          userId,
          timestamp: {
            [Op.between]: [today, tomorrow]
          }
        },
        order: [['timestamp', 'DESC']],
        transaction: t
      });

      console.log('📊 Último registro encontrado:', lastRecord?.type);

      // Validações de sequência lógica
      if (lastRecord) {
        const validTransitions = {
          'entry': ['lunch_start', 'exit'],
          'lunch_start': ['lunch_end'],
          'lunch_end': ['exit'],
          'exit': ['entry']
        };

        const allowedNext = validTransitions[lastRecord.type];
        
        if (!allowedNext || !allowedNext.includes(type)) {
          await t.rollback();
          return res.status(400).json({ 
            error: `Sequência inválida. Último registro foi: ${lastRecord.type}. Próximo permitido: ${allowedNext?.join(' ou ')}` 
          });
        }

        // Verificar se já existe registro do mesmo tipo no mesmo dia (exceto para exit)
        if (type !== 'exit') {
          const existingSameType = await TimeRecord.findOne({
            where: {
              userId,
              type,
              timestamp: {
                [Op.between]: [today, tomorrow]
              }
            },
            transaction: t
          });

          if (existingSameType) {
            await t.rollback();
            return res.status(400).json({ 
              error: `Você já registrou ${type} hoje` 
            });
          }
        }
      } else if (type !== 'entry') {
        // Primeiro registro do dia deve ser 'entry'
        await t.rollback();
        return res.status(400).json({ 
          error: 'Primeiro registro do dia deve ser a entrada' 
        });
      }

      // Verificar intervalo mínimo entre registros (1 minuto)
      if (lastRecord) {
        const timeDiff = (new Date() - new Date(lastRecord.timestamp)) / (1000 * 60); // diferença em minutos
        if (timeDiff < 1) {
          await t.rollback();
          return res.status(400).json({ 
            error: 'Aguarde pelo menos 1 minuto entre registros' 
          });
        }
      }

      // Criar registro
      const timeRecord = await TimeRecord.create({
        userId,
        type,
        notes: notes || null,
        timestamp: new Date()
      }, { transaction: t });

      await t.commit();

      console.log('✅ Ponto registrado com sucesso:', timeRecord.id);

      res.status(201).json({
        message: 'Ponto registrado com sucesso!',
        timeRecord: {
          id: timeRecord.id,
          type: timeRecord.type,
          timestamp: timeRecord.timestamp,
          notes: timeRecord.notes
        }
      });

    } catch (error) {
      await t.rollback();
      console.error('❌ Erro ao registrar ponto:', error);
      res.status(500).json({ error: 'Erro interno do servidor: ' + error.message });
    }
  },

  async getUserRecords(req, res) {
    try {
      const userId = req.user.id;
      const { startDate, endDate } = req.query;

      console.log('📋 Buscando registros para usuário:', userId);

      let whereClause = { userId };

      // Filtrar por data se fornecido
      if (startDate && endDate) {
        whereClause.timestamp = {
          [Op.between]: [new Date(startDate), new Date(endDate)]
        };
      } else {
        // Por padrão, mostrar registros dos últimos 7 dias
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
          attributes: ['name', 'email'],
          as: 'user'
        }]
      });

      console.log(`📊 Encontrados ${records.length} registros`);

      res.json({ records });
    } catch (error) {
      console.error('❌ Erro ao buscar registros:', error);
      res.status(500).json({ error: 'Erro interno do servidor: ' + error.message });
    }
  },

  async getAllRecords(req, res) {
    try {
      const { startDate, endDate, userId } = req.query;

      let whereClause = {};
      
      // Filtros para admin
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

      if (userId) {
        whereClause.userId = userId;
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
      console.error('❌ Erro ao buscar todos os registros:', error);
      res.status(500).json({ error: 'Erro interno do servidor: ' + error.message });
    }
  },

  async getCurrentStatus(req, res) {
    try {
      const userId = req.user.id;
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const lastRecord = await TimeRecord.findOne({
        where: {
          userId,
          timestamp: {
            [Op.between]: [today, tomorrow]
          }
        },
        order: [['timestamp', 'DESC']]
      });

      const todayRecords = await TimeRecord.findAll({
        where: {
          userId,
          timestamp: {
            [Op.between]: [today, tomorrow]
          }
        },
        order: [['timestamp', 'ASC']]
      });

      // Determinar próximos tipos permitidos
      let nextAllowedTypes = ['entry'];
      if (lastRecord) {
        const validTransitions = {
          'entry': ['lunch_start', 'exit'],
          'lunch_start': ['lunch_end'],
          'lunch_end': ['exit'],
          'exit': ['entry']
        };
        nextAllowedTypes = validTransitions[lastRecord.type] || ['entry'];
      }

      res.json({
        lastRecord,
        todayRecords,
        nextAllowedTypes
      });

    } catch (error) {
      console.error('❌ Erro ao buscar status:', error);
      res.status(500).json({ error: 'Erro interno do servidor: ' + error.message });
    }
  }
};

module.exports = timeRecordController;