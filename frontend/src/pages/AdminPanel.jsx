import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { adminAPI } from '../services/api';

export const AdminPanel = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [allRecords, setAllRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Carregar estatísticas
  const loadStats = async () => {
    try {
      const response = await adminAPI.get('/stats');
      setStats(response.data.stats);
    } catch (error) {
      console.error('Erro ao carregar estatísticas:', error);
      setMessage('Erro ao carregar estatísticas');
    }
  };

  // Carregar usuários
  const loadUsers = async () => {
    try {
      const response = await adminAPI.get('/users');
      setUsers(response.data.users);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
      setMessage('Erro ao carregar usuários');
    }
  };

  // Carregar todos os registros
  const loadAllRecords = async () => {
    try {
      const response = await adminAPI.get('/time-records');
      setAllRecords(response.data.records);
    } catch (error) {
      console.error('Erro ao carregar registros:', error);
      setMessage('Erro ao carregar registros');
    }
  };

  useEffect(() => {
    if (activeTab === 'dashboard') {
      loadStats();
    } else if (activeTab === 'users') {
      loadUsers();
    } else if (activeTab === 'records') {
      loadAllRecords();
    }
  }, [activeTab]);

  const handleCreateUser = async (userData) => {
    setLoading(true);
    try {
      await adminAPI.post('/users', userData);
      setMessage('Usuário criado com sucesso!');
      loadUsers(); // Recarregar lista
    } catch (error) {
      setMessage(error.response?.data?.error || 'Erro ao criar usuário');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateUser = async (userId, userData) => {
    setLoading(true);
    try {
      await adminAPI.put(`/users/${userId}`, userData);
      setMessage('Usuário atualizado com sucesso!');
      loadUsers(); // Recarregar lista
    } catch (error) {
      setMessage(error.response?.data?.error || 'Erro ao atualizar usuário');
    } finally {
      setLoading(false);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="text-center">
            <h3 className="text-lg font-medium text-gray-900">Acesso Negado</h3>
            <p className="mt-2 text-sm text-gray-500">
              Você não tem permissão para acessar o painel administrativo.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Painel Administrativo
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Gerencie usuários, registros e visualize estatísticas do sistema
          </p>
        </div>
      </div>

      {/* Navegação */}
      <div className="bg-white shadow rounded-lg">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex">
            {[
              { id: 'dashboard', name: '📊 Dashboard', icon: '📊' },
              { id: 'users', name: '👥 Usuários', icon: '👥' },
              { id: 'records', name: '📋 Todos os Registros', icon: '📋' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                } flex-1 whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm text-center`}
              >
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {message && (
            <div className={`mb-4 p-3 rounded ${
              message.includes('Erro') 
                ? 'bg-red-50 text-red-700 border border-red-200' 
                : 'bg-green-50 text-green-700 border border-green-200'
            }`}>
              {message}
            </div>
          )}

          {activeTab === 'dashboard' && <AdminDashboard stats={stats} />}
          {activeTab === 'users' && (
            <UsersManagement 
              users={users} 
              onCreateUser={handleCreateUser}
              onUpdateUser={handleUpdateUser}
              loading={loading}
            />
          )}
          {activeTab === 'records' && <AllRecords records={allRecords} />}
        </div>
      </div>
    </div>
  );
};

// Componente para Dashboard Admin
const AdminDashboard = ({ stats }) => {
  if (!stats) {
    return (
      <div className="text-center py-8">
        <div className="loading-spinner mx-auto"></div>
        <p className="mt-2 text-gray-500">Carregando estatísticas...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-medium text-gray-900">Visão Geral do Sistema</h2>
      
      {/* Estatísticas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="bg-blue-50 p-4 rounded-lg">
          <p className="text-sm font-medium text-blue-800">Total de Usuários</p>
          <p className="text-2xl font-bold text-blue-900">{stats.totalUsers}</p>
          <p className="text-xs text-blue-700 mt-1">
            {stats.activeUsers} ativos
          </p>
        </div>
        <div className="bg-green-50 p-4 rounded-lg">
          <p className="text-sm font-medium text-green-800">Registros Hoje</p>
          <p className="text-2xl font-bold text-green-900">{stats.todayRecords}</p>
          <p className="text-xs text-green-700 mt-1">
            {stats.usersWithRecordsToday} usuários
          </p>
        </div>
        <div className="bg-yellow-50 p-4 rounded-lg">
          <p className="text-sm font-medium text-yellow-800">Última Semana</p>
          <p className="text-2xl font-bold text-yellow-900">{stats.lastWeekRecords}</p>
          <p className="text-xs text-yellow-700 mt-1">
            registros
          </p>
        </div>
        <div className="bg-purple-50 p-4 rounded-lg">
          <p className="text-sm font-medium text-purple-800">Status</p>
          <p className="text-lg font-bold text-purple-900 capitalize">
            {stats.systemStatus}
          </p>
          <p className="text-xs text-purple-700 mt-1">
            Sistema
          </p>
        </div>
      </div>

      {/* Ações Rápidas */}
      <div className="bg-gray-50 p-4 rounded-lg">
        <h3 className="text-md font-medium text-gray-900 mb-3">Ações Rápidas</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <button className="bg-white p-3 rounded shadow text-left hover:bg-gray-50">
            <div className="font-medium text-gray-900">Criar Usuário</div>
            <div className="text-sm text-gray-500">Adicionar novo colaborador</div>
          </button>
          <button className="bg-white p-3 rounded shadow text-left hover:bg-gray-50">
            <div className="font-medium text-gray-900">Relatório</div>
            <div className="text-sm text-gray-500">Gerar relatório mensal</div>
          </button>
          <button className="bg-white p-3 rounded shadow text-left hover:bg-gray-50">
            <div className="font-medium text-gray-900">Backup</div>
            <div className="text-sm text-gray-500">Fazer backup dos dados</div>
          </button>
        </div>
      </div>
    </div>
  );
};

// Componente para Gestão de Usuários
const UsersManagement = ({ users, onCreateUser, onUpdateUser, loading }) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'employee'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingUser) {
      onUpdateUser(editingUser.id, formData);
      setEditingUser(null);
    } else {
      onCreateUser(formData);
    }
    setFormData({ name: '', email: '', password: '', role: 'employee' });
    setShowCreateForm(false);
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role
    });
    setShowCreateForm(true);
  };

  const handleCancel = () => {
    setShowCreateForm(false);
    setEditingUser(null);
    setFormData({ name: '', email: '', password: '', role: 'employee' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-medium text-gray-900">Gestão de Usuários</h2>
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700"
        >
          + Novo Usuário
        </button>
      </div>

      {/* Formulário de Criar/Editar */}
      {showCreateForm && (
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-md font-medium text-gray-900 mb-3">
            {editingUser ? 'Editar Usuário' : 'Criar Novo Usuário'}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Nome completo"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                required
              />
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                required
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                type="password"
                placeholder={editingUser ? "Nova senha (deixe em branco para manter)" : "Senha"}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                required={!editingUser}
              />
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="employee">Funcionário</option>
                <option value="admin">Administrador</option>
              </select>
            </div>
            <div className="flex space-x-2">
              <button
                type="submit"
                disabled={loading}
                className="bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 disabled:opacity-50"
              >
                {loading ? 'Salvando...' : (editingUser ? 'Atualizar' : 'Criar')}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
              >
                Cancelar
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de Usuários */}
      <div className="overflow-hidden shadow ring-1 ring-black ring-opacity-5 md:rounded-lg">
        <table className="min-w-full divide-y divide-gray-300">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Usuário
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Função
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
            {users.map((user) => (
              <tr key={user.id}>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div>
                    <div className="text-sm font-medium text-gray-900">{user.name}</div>
                    <div className="text-sm text-gray-500">{user.email}</div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    user.role === 'admin' 
                      ? 'bg-purple-100 text-purple-800' 
                      : 'bg-blue-100 text-blue-800'
                  }`}>
                    {user.role === 'admin' ? 'Administrador' : 'Funcionário'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    user.isActive 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {user.isActive ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  <button
                    onClick={() => handleEdit(user)}
                    className="text-primary-600 hover:text-primary-900 mr-3"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => onUpdateUser(user.id, { isActive: !user.isActive })}
                    className="text-gray-600 hover:text-gray-900"
                  >
                    {user.isActive ? 'Desativar' : 'Ativar'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Componente para Todos os Registros
const AllRecords = ({ records }) => {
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

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-medium text-gray-900">Todos os Registros</h2>
      
      {records.length === 0 ? (
        <div className="text-center text-gray-500 py-8">
          <p>Nenhum registro encontrado.</p>
        </div>
      ) : (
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
                  Data/Hora
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Observações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {records.map((record) => (
                <tr key={record.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {record.user?.name}
                      </div>
                      <div className="text-sm text-gray-500">
                        {record.user?.email}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={getTypeBadge(record.type)}>
                      {getTypeLabel(record.type)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(record.timestamp).toLocaleString('pt-BR')}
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
  );
};

export default AdminPanel;