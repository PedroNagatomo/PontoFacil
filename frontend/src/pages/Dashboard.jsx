import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { timeRecordsAPI } from '../services/api';
import { TimeRecordsList } from '../components/TimeRecordsList';
import AbsenceRequests from '../components/AbsenceRequests';

export const Dashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [todayRecords, setTodayRecords] = useState([]);
  const [lastRecord, setLastRecord] = useState(null);
  const [nextAllowedTypes, setNextAllowedTypes] = useState(['entry']);
  const [activeTab, setActiveTab] = useState('today'); // 'today', 'history', 'absence'

  // Carregar status atual e registros do dia
  const loadCurrentStatus = async () => {
    try {
      const [statusResponse, recordsResponse] = await Promise.all([
        timeRecordsAPI.get('/status'),
        timeRecordsAPI.get('/my-records?startDate=' + new Date().toISOString().split('T')[0])
      ]);

      setLastRecord(statusResponse.data.lastRecord);
      setTodayRecords(statusResponse.data.todayRecords);
      setNextAllowedTypes(statusResponse.data.nextAllowedTypes || ['entry']);
    } catch (error) {
      console.error('Erro ao carregar status:', error);
    }
  };

  useEffect(() => {
    loadCurrentStatus();
  }, []);

  const handleRegisterTime = async (type) => {
    setLoading(true);
    setMessage('');
    setMessageType('');

    try {
      const response = await timeRecordsAPI.post('/register', { type });
      
      setMessage(`Ponto registrado com sucesso! (${getTypeLabel(type)})`);
      setMessageType('success');
      
      // Recarregar status após registro
      await loadCurrentStatus();
    } catch (error) {
      const errorMsg = error.response?.data?.error || 'Erro ao registrar ponto';
      setMessage(errorMsg);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const getTypeLabel = (type) => {
    const labels = {
      'entry': 'Entrada',
      'lunch_start': 'Início Almoço',
      'lunch_end': 'Fim Almoço', 
      'exit': 'Saída'
    };
    return labels[type] || type;
  };

  const getTypeColor = (type) => {
    const colors = {
      'entry': 'bg-green-500 hover:bg-green-600',
      'lunch_start': 'bg-yellow-500 hover:bg-yellow-600',
      'lunch_end': 'bg-blue-500 hover:bg-blue-600',
      'exit': 'bg-red-500 hover:bg-red-600'
    };
    return colors[type] || 'bg-gray-500 hover:bg-gray-600';
  };

  const timeButtons = [
    { type: 'entry', label: '📥 Entrada' },
    { type: 'lunch_start', label: '🍽️ Início Almoço' },
    { type: 'lunch_end', label: '↩️ Fim Almoço' },
    { type: 'exit', label: '📤 Saída' },
  ];

  // Calcular horas trabalhadas
  const calculateWorkedTime = () => {
    if (todayRecords.length < 2) return '00:00';
    
    const entryRecord = todayRecords.find(r => r.type === 'entry');
    const exitRecord = todayRecords.find(r => r.type === 'exit');
    
    if (entryRecord && exitRecord) {
      const diff = new Date(exitRecord.timestamp) - new Date(entryRecord.timestamp);
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    }
    
    return '00:00';
  };

  return (
    <div className="space-y-6">
      {/* Header com Estatísticas */}
      <div className="bg-white overflow-hidden shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Bem-vindo, {user?.name}!
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {user?.role === 'admin' ? 'Painel Administrativo' : 'Controle de Ponto'}
          </p>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm font-medium text-blue-800">Status Atual</p>
              <p className="text-lg font-bold text-blue-900">
                {lastRecord ? getTypeLabel(lastRecord.type) : 'Não registrado'}
              </p>
            </div>
            <div className="bg-green-50 p-3 rounded-lg">
              <p className="text-sm font-medium text-green-800">Horas Hoje</p>
              <p className="text-lg font-bold text-green-900">{calculateWorkedTime()}</p>
            </div>
            <div className="bg-purple-50 p-3 rounded-lg">
              <p className="text-sm font-medium text-purple-800">Registros Hoje</p>
              <p className="text-lg font-bold text-purple-900">{todayRecords.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Navegação entre Abas */}
      <div className="bg-white shadow rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex">
            <button
              onClick={() => setActiveTab('today')}
              className={`${
                activeTab === 'today'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } flex-1 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm text-center`}
            >
              ⏰ Registrar Ponto
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`${
                activeTab === 'history'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } flex-1 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm text-center`}
            >
              📊 Histórico Completo
            </button>
            <button
              onClick={() => setActiveTab('absence')}
              className={`${
                activeTab === 'absence'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } flex-1 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm text-center`}
            >
              🏥 Justificativas
            </button>
          </nav>
        </div>

        <div className="p-6">
          {activeTab === 'today' ? (
            /* ABA HOJE - REGISTRAR PONTO */
            <div className="space-y-6">
              {/* Botões de Registro */}
              <div>
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Registrar Ponto
                </h3>
                
                {message && (
                  <div className={`mb-4 p-3 rounded ${
                    messageType === 'error' 
                      ? 'bg-red-50 text-red-700 border border-red-200' 
                      : 'bg-green-50 text-green-700 border border-green-200'
                  }`}>
                    {message}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {timeButtons.map((button) => (
                    <button
                      key={button.type}
                      onClick={() => handleRegisterTime(button.type)}
                      disabled={loading || !nextAllowedTypes.includes(button.type)}
                      className={`${getTypeColor(button.type)} ${
                        !nextAllowedTypes.includes(button.type) 
                          ? 'opacity-30 cursor-not-allowed' 
                          : ''
                      } text-white font-bold py-4 px-4 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {button.label}
                      {!nextAllowedTypes.includes(button.type) && (
                        <span className="block text-xs mt-1 opacity-75">Não permitido</span>
                      )}
                    </button>
                  ))}
                </div>

                <div className="mt-4 text-sm text-gray-500">
                  <p>Horário atual: {new Date().toLocaleString('pt-BR')}</p>
                  <p className="mt-1">
                    Próximo ponto permitido: {nextAllowedTypes.map(getTypeLabel).join(' ou ')}
                  </p>
                </div>
              </div>

              {/* Registros de Hoje */}
              <div>
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Seus Registros de Hoje
                </h3>
                
                {todayRecords.length === 0 ? (
                  <div className="text-center text-gray-500 py-8">
                    <p>Nenhum registro hoje.</p>
                    <p className="text-sm">Comece registrando sua entrada.</p>
                  </div>
                ) : (
                  <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
                    <table className="min-w-full divide-y divide-gray-300">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Tipo
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Horário
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Observações
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {todayRecords.map((record) => (
                          <tr key={record.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                                record.type === 'entry' ? 'bg-green-100 text-green-800' :
                                record.type === 'lunch_start' ? 'bg-yellow-100 text-yellow-800' :
                                record.type === 'lunch_end' ? 'bg-blue-100 text-blue-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {getTypeLabel(record.type)}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {new Date(record.timestamp).toLocaleTimeString('pt-BR')}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {record.notes || '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          ) : activeTab === 'history' ? (
            /* ABA HISTÓRICO */
            <TimeRecordsList />
          ) : (
            /* ABA JUSTIFICATIVAS */
            <AbsenceRequests />
          )}
        </div>
      </div>

      {/* Admin Panel (apenas para administradores) */}
      {user?.role === 'admin' && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
              Painel Administrativo
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-medium text-blue-900">Total de Usuários</h4>
                <p className="text-2xl font-bold text-blue-600">1</p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h4 className="font-medium text-green-900">Pontos Hoje</h4>
                <p className="text-2xl font-bold text-green-600">{todayRecords.length}</p>
              </div>
              <div className="bg-purple-50 p-4 rounded-lg">
                <h4 className="font-medium text-purple-900">Sistema</h4>
                <p className="text-lg font-bold text-purple-600">Online</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};