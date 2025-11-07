import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { absenceAPI } from '../services/api';

export const AbsenceRequests = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('my-requests');
  const [myRequests, setMyRequests] = useState([]);
  const [allRequests, setAllRequests] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const [formData, setFormData] = useState({
    type: 'sick_leave',
    startDate: '',
    endDate: '',
    reason: '',
    document: ''
  });

  const loadMyRequests = async () => {
    try {
      const response = await absenceAPI.get('/my-requests');
      setMyRequests(response.data.requests);
    } catch (error) {
      console.error('Erro ao carregar solicitações:', error);
      setMessage('Erro ao carregar solicitações');
    }
  };

  const loadAllRequests = async () => {
    try {
      const response = await absenceAPI.get('/requests');
      setAllRequests(response.data.requests);
    } catch (error) {
      console.error('Erro ao carregar todas as solicitações:', error);
      setMessage('Erro ao carregar solicitações');
    }
  };

  useEffect(() => {
    if (activeTab === 'my-requests') {
      loadMyRequests();
    } else if (activeTab === 'all-requests' && user?.role === 'admin') {
      loadAllRequests();
    }
  }, [activeTab, user]);

  const handleCreateRequest = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      await absenceAPI.post('/requests', formData);
      setMessage('Solicitação criada com sucesso!');
      setShowCreateForm(false);
      setFormData({
        type: 'sick_leave',
        startDate: '',
        endDate: '',
        reason: '',
        document: ''
      });
      loadMyRequests();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Erro ao criar solicitação');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (requestId, status, adminNotes = '') => {
    setLoading(true);
    try {
      await absenceAPI.put(`/requests/${requestId}/status`, { status, adminNotes });
      setMessage(`Solicitação ${status === 'approved' ? 'aprovada' : 'recusada'} com sucesso!`);
      loadAllRequests();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Erro ao atualizar solicitação');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRequest = async (requestId) => {
    if (!window.confirm('Tem certeza que deseja deletar esta solicitação?')) {
      return;
    }

    setLoading(true);
    try {
      await absenceAPI.delete(`/requests/${requestId}`);
      setMessage('Solicitação deletada com sucesso!');
      loadMyRequests();
    } catch (error) {
      setMessage(error.response?.data?.error || 'Erro ao deletar solicitação');
    } finally {
      setLoading(false);
    }
  };

  const getTypeLabel = (type) => {
    const labels = {
      'sick_leave': 'Atestado Médico',
      'vacation': 'Férias',
      'personal': 'Assunto Pessoal',
      'other': 'Outro'
    };
    return labels[type] || type;
  };

  const getStatusBadge = (status) => {
    const styles = {
      'pending': 'bg-yellow-100 text-yellow-800',
      'approved': 'bg-green-100 text-green-800',
      'rejected': 'bg-red-100 text-red-800'
    };
    return `inline-flex px-2 py-1 text-xs font-semibold rounded-full ${styles[status]}`;
  };

  const getStatusLabel = (status) => {
    const labels = {
      'pending': 'Pendente',
      'approved': 'Aprovado',
      'rejected': 'Recusado'
    };
    return labels[status] || status;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-medium text-gray-900">Solicitações de Ausência</h2>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700"
        >
          + Nova Solicitação
        </button>
      </div>

      {user?.role === 'admin' && (
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex">
            <button
              onClick={() => setActiveTab('my-requests')}
              className={`${
                activeTab === 'my-requests'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } flex-1 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm text-center`}
            >
              Minhas Solicitações
            </button>
            <button
              onClick={() => setActiveTab('all-requests')}
              className={`${
                activeTab === 'all-requests'
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } flex-1 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm text-center`}
            >
              Todas as Solicitações
            </button>
          </nav>
        </div>
      )}

      {message && (
        <div className={`p-3 rounded ${
          message.includes('Erro') 
            ? 'bg-red-50 text-red-700 border border-red-200' 
            : 'bg-green-50 text-green-700 border border-green-200'
        }`}>
          {message}
        </div>
      )}

      {showCreateForm && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Nova Solicitação de Ausência</h3>
          <form onSubmit={handleCreateRequest} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">Tipo</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  required
                >
                  <option value="sick_leave">Atestado Médico</option>
                  <option value="vacation">Férias</option>
                  <option value="personal">Assunto Pessoal</option>
                  <option value="other">Outro</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Documento (opcional)</label>
                <input
                  type="text"
                  value={formData.document}
                  onChange={(e) => setFormData({ ...formData, document: e.target.value })}
                  placeholder="Número do documento, etc."
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-gray-700">Data Inicial</label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700">Data Final</label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Motivo</label>
              <textarea
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                rows={3}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                placeholder="Descreva o motivo da ausência..."
                required
              />
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:opacity-50"
              >
                {loading ? 'Enviando...' : 'Enviar Solicitação'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white shadow rounded-lg">
        <div className="p-6">
          {activeTab === 'my-requests' ? (
            <MyRequestsList 
              requests={myRequests}
              onDelete={handleDeleteRequest}
              getTypeLabel={getTypeLabel}
              getStatusBadge={getStatusBadge}
              getStatusLabel={getStatusLabel}
              loading={loading}
            />
          ) : (
            <AllRequestsList 
              requests={allRequests}
              onStatusUpdate={handleStatusUpdate}
              getTypeLabel={getTypeLabel}
              getStatusBadge={getStatusBadge}
              getStatusLabel={getStatusLabel}
              loading={loading}
            />
          )}
        </div>
      </div>
    </div>
  );
};

const MyRequestsList = ({ requests, onDelete, getTypeLabel, getStatusBadge, getStatusLabel, loading }) => {
  if (requests.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        <p>Nenhuma solicitação encontrada.</p>
        <p className="text-sm">Crie sua primeira solicitação de ausência.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
      <table className="min-w-full divide-y divide-gray-300">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Tipo
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Período
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Ações
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {requests.map((request) => (
            <tr key={request.id}>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">
                  {getTypeLabel(request.type)}
                </div>
                <div className="text-sm text-gray-500">
                  {request.reason.substring(0, 50)}...
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {new Date(request.startDate).toLocaleDateString('pt-BR')} a {' '}
                {new Date(request.endDate).toLocaleDateString('pt-BR')}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={getStatusBadge(request.status)}>
                  {getStatusLabel(request.status)}
                </span>
                {request.adminNotes && (
                  <div className="text-xs text-gray-500 mt-1">
                    {request.adminNotes}
                  </div>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {request.status === 'pending' && (
                  <button
                    onClick={() => onDelete(request.id)}
                    disabled={loading}
                    className="text-red-600 hover:text-red-900 disabled:opacity-50"
                  >
                    Deletar
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const AllRequestsList = ({ requests, onStatusUpdate, getTypeLabel, getStatusBadge, getStatusLabel, loading }) => {
  const [approvalNotes, setApprovalNotes] = useState({});

  if (requests.length === 0) {
    return (
      <div className="text-center text-gray-500 py-8">
        <p>Nenhuma solicitação encontrada.</p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
      <table className="min-w-full divide-y divide-gray-300">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Usuário
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Tipo
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Período
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Ações
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {requests.map((request) => (
            <tr key={request.id}>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">
                  {request.user?.name}
                </div>
                <div className="text-sm text-gray-500">
                  {request.user?.email}
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <div className="text-sm font-medium text-gray-900">
                  {getTypeLabel(request.type)}
                </div>
                <div className="text-sm text-gray-500">
                  {request.reason.substring(0, 50)}...
                </div>
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {new Date(request.startDate).toLocaleDateString('pt-BR')} a {' '}
                {new Date(request.endDate).toLocaleDateString('pt-BR')}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">
                <span className={getStatusBadge(request.status)}>
                  {getStatusLabel(request.status)}
                </span>
                {request.approver && (
                  <div className="text-xs text-gray-500 mt-1">
                    Por: {request.approver?.name}
                  </div>
                )}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {request.status === 'pending' && (
                  <div className="space-y-2">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => onStatusUpdate(request.id, 'approved', approvalNotes[request.id] || '')}
                        disabled={loading}
                        className="bg-green-600 text-white px-3 py-1 rounded text-xs hover:bg-green-700 disabled:opacity-50"
                      >
                        Aprovar
                      </button>
                      <button
                        onClick={() => onStatusUpdate(request.id, 'rejected', approvalNotes[request.id] || '')}
                        disabled={loading}
                        className="bg-red-600 text-white px-3 py-1 rounded text-xs hover:bg-red-700 disabled:opacity-50"
                      >
                        Recusar
                      </button>
                    </div>
                    <input
                      type="text"
                      placeholder="Observações (opcional)"
                      value={approvalNotes[request.id] || ''}
                      onChange={(e) => setApprovalNotes(prev => ({
                        ...prev,
                        [request.id]: e.target.value
                      }))}
                      className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                    />
                  </div>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AbsenceRequests;