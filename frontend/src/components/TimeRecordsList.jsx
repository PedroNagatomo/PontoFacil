import { useState, useEffect } from 'react';
import { timeRecordsAPI } from '../services/api';

export const TimeRecordsList = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  });

  const loadRecords = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);

      const response = await timeRecordsAPI.get(`/my-records?${params}`);
      setRecords(response.data.records);
    } catch (error) {
      console.error('Erro ao carregar registros:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleApplyFilters = () => {
    loadRecords();
  };

  const handleResetFilters = () => {
    const today = new Date().toISOString().split('T')[0];
    setFilters({
      startDate: today,
      endDate: today
    });
  };

  const calculateTotals = () => {
    let totalHours = 0;
    let totalDays = new Set();
    let entriesCount = 0;

    records.forEach(record => {
      const date = record.timestamp.split('T')[0];
      totalDays.add(date);
      
      if (record.type === 'entry') entriesCount++;
    });

    const recordsByDate = {};
    records.forEach(record => {
      const date = record.timestamp.split('T')[0];
      if (!recordsByDate[date]) recordsByDate[date] = [];
      recordsByDate[date].push(record);
    });

    Object.values(recordsByDate).forEach(dayRecords => {
      const entry = dayRecords.find(r => r.type === 'entry');
      const exit = dayRecords.find(r => r.type === 'exit');
      
      if (entry && exit) {
        const diff = new Date(exit.timestamp) - new Date(entry.timestamp);
        totalHours += diff / (1000 * 60 * 60);
      }
    });

    return {
      totalHours: totalHours.toFixed(2),
      totalDays: totalDays.size,
      entriesCount
    };
  };

  const totals = calculateTotals();

  const getTypeLabel = (type) => {
    const labels = {
      'entry': 'Entrada',
      'lunch_start': 'Início Almoço',
      'lunch_end': 'Fim Almoço', 
      'exit': 'Saída'
    };
    return labels[type] || type;
  };

  const getTypeBadge = (type) => {
    const styles = {
      'entry': 'bg-green-100 text-green-800',
      'lunch_start': 'bg-yellow-100 text-yellow-800',
      'lunch_end': 'bg-blue-100 text-blue-800',
      'exit': 'bg-red-100 text-red-800'
    };
    return `inline-flex px-2 py-1 text-xs font-semibold rounded-full ${styles[type]}`;
  };

  const groupedRecords = records.reduce((groups, record) => {
    const date = record.timestamp.split('T')[0];
    if (!groups[date]) groups[date] = [];
    groups[date].push(record);
    return groups;
  }, {});

  const sortedDates = Object.keys(groupedRecords).sort((a, b) => new Date(b) - new Date(a));

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Filtros e Estatísticas
          </h3>
          
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data Inicial
              </label>
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data Final
              </label>
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              />
            </div>
            
            <div className="flex items-end space-x-2">
              <button
                onClick={handleApplyFilters}
                disabled={loading}
                className="flex-1 bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50"
              >
                {loading ? 'Carregando...' : 'Aplicar Filtros'}
              </button>
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                Limpar
              </button>
            </div>
          </div>

          {/* Estatísticas */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="bg-blue-50 p-4 rounded-lg">
              <p className="text-sm font-medium text-blue-800">Total de Horas</p>
              <p className="text-2xl font-bold text-blue-900">{totals.totalHours}h</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <p className="text-sm font-medium text-green-800">Dias Trabalhados</p>
              <p className="text-2xl font-bold text-green-900">{totals.totalDays}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <p className="text-sm font-medium text-purple-800">Registros</p>
              <p className="text-2xl font-bold text-purple-900">{records.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de Registros */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
            Histórico de Registros
          </h3>

          {loading ? (
            <div className="text-center py-8">
              <div className="loading-spinner mx-auto"></div>
              <p className="mt-2 text-gray-500">Carregando registros...</p>
            </div>
          ) : records.length === 0 ? (
            <div className="text-center text-gray-500 py-8">
              <p>Nenhum registro encontrado para o período selecionado.</p>
              <p className="text-sm">Tente ajustar os filtros de data.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {sortedDates.map(date => (
                <div key={date} className="border border-gray-200 rounded-lg">
                  <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                    <h4 className="text-lg font-medium text-gray-900">
                      {new Date(date).toLocaleDateString('pt-BR', { 
                        weekday: 'long', 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </h4>
                  </div>
                  
                  <div className="divide-y divide-gray-200">
                    {groupedRecords[date]
                      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
                      .map(record => (
                        <div key={record.id} className="px-4 py-3 flex justify-between items-center">
                          <div className="flex items-center space-x-4">
                            <span className={getTypeBadge(record.type)}>
                              {getTypeLabel(record.type)}
                            </span>
                            <span className="text-sm text-gray-500">
                              {record.notes || 'Sem observações'}
                            </span>
                          </div>
                          
                          <div className="text-right">
                            <div className="text-sm font-medium text-gray-900">
                              {new Date(record.timestamp).toLocaleTimeString('pt-BR')}
                            </div>
                            <div className="text-xs text-gray-500">
                              {new Date(record.timestamp).toLocaleDateString('pt-BR')}
                            </div>
                          </div>
                        </div>
                      ))
                    }
                  </div>

                  {/* Resumo do dia */}
                  {groupedRecords[date].some(r => r.type === 'entry') && 
                   groupedRecords[date].some(r => r.type === 'exit') && (
                    <div className="bg-gray-50 px-4 py-2 border-t border-gray-200">
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Horas trabalhadas:</span>
                        <span className="font-medium">
                          {(() => {
                            const dayRecords = groupedRecords[date];
                            const entry = dayRecords.find(r => r.type === 'entry');
                            const exit = dayRecords.find(r => r.type === 'exit');
                            
                            if (entry && exit) {
                              const diff = new Date(exit.timestamp) - new Date(entry.timestamp);
                              const hours = Math.floor(diff / (1000 * 60 * 60));
                              const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                              return `${hours}h ${minutes}m`;
                            }
                            return 'Dia incompleto';
                          })()}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};