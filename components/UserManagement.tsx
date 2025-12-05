import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  Plus, 
  MoreVertical, 
  Shield, 
  Mail, 
  Edit, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  UserPlus, 
  Key, 
  Cpu, 
  Lock, 
  X,
  Save,
  Activity,
  UserCheck
} from 'lucide-react';
import { User, UserRole, UserStatus, UserManagementProps } from '../types';
import { storageService } from '../services/storageService';
import { useNotification } from '../context/NotificationContext';

const UserManagement: React.FC<UserManagementProps> = ({ agents }) => {
  const { showNotification } = useNotification();
  const [users, setUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | UserStatus>('all');
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState<Partial<User>>({
    name: '',
    email: '',
    role: 'viewer',
    status: 'active',
    assignedAgents: []
  });

  useEffect(() => {
    setUsers(storageService.loadUsers());
  }, []);

  const handleSaveUser = () => {
    if (!formData.name || !formData.email) {
      showNotification("Name and Email are required.", "error");
      return;
    }

    let updatedUsers = [...users];

    if (editingUser) {
      // Update existing
      updatedUsers = users.map(u => u.id === editingUser.id ? { ...u, ...formData } as User : u);
      showNotification("User updated successfully.", "success");
    } else {
      // Create new
      const newUser: User = {
        id: `u${Date.now()}`,
        name: formData.name!,
        email: formData.email!,
        role: formData.role as UserRole,
        status: formData.status as UserStatus,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${formData.name}`,
        lastActive: 'Never',
        assignedAgents: formData.assignedAgents || []
      };
      updatedUsers = [...users, newUser];
      showNotification("User created successfully.", "success");
    }

    setUsers(updatedUsers);
    storageService.saveUsers(updatedUsers);
    handleCloseModal();
  };

  const handleDeleteUser = (id: string) => {
    if (confirm("Are you sure you want to delete this user? This action cannot be undone.")) {
      const updatedUsers = users.filter(u => u.id !== id);
      setUsers(updatedUsers);
      storageService.saveUsers(updatedUsers);
      showNotification("User deleted successfully.", "success");
    }
  };

  const handleOpenModal = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setFormData(user);
    } else {
      setEditingUser(null);
      setFormData({
        name: '',
        email: '',
        role: 'viewer',
        status: 'active',
        assignedAgents: []
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
  };

  const toggleAgentAllocation = (agentId: string) => {
    setFormData(prev => {
      const current = prev.assignedAgents || [];
      if (current.includes(agentId)) {
        return { ...prev, assignedAgents: current.filter(id => id !== agentId) };
      } else {
        return { ...prev, assignedAgents: [...current, agentId] };
      }
    });
  };

  // Filter Logic
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          user.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  });

  const getRoleBadgeColor = (role: UserRole) => {
    switch (role) {
      case 'admin': return 'bg-rose-500/10 text-rose-400 border-rose-500/20';
      case 'manager': return 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20';
      case 'editor': return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20';
      default: return 'bg-slate-500/10 text-slate-400 border-slate-500/20';
    }
  };

  const getStatusColor = (status: UserStatus) => {
    switch(status) {
      case 'active': return 'bg-emerald-500';
      case 'suspended': return 'bg-rose-500';
      case 'pending': return 'bg-amber-500';
      default: return 'bg-slate-500';
    }
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-slide-up pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Users className="w-8 h-8 text-indigo-400" />
            Team & User Management
          </h1>
          <p className="text-slate-400 text-sm max-w-2xl">
            Manage access, roles, and resource allocation for your organization members.
          </p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl transition-all shadow-lg hover:shadow-indigo-500/25 font-bold text-sm"
        >
          <UserPlus className="w-4 h-4" />
          Add User
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Users', value: users.length, icon: Users, color: 'text-indigo-400' },
          { label: 'Active', value: users.filter(u => u.status === 'active').length, icon: UserCheck, color: 'text-emerald-400' },
          { label: 'Admins', value: users.filter(u => u.role === 'admin').length, icon: Shield, color: 'text-rose-400' },
          { label: 'Pending', value: users.filter(u => u.status === 'pending').length, icon: Activity, color: 'text-amber-400' },
        ].map((stat, idx) => (
          <div key={idx} className="glass-card p-4 rounded-xl border border-white/5 flex items-center gap-4">
            <div className={`p-3 rounded-lg bg-white/5 ${stat.color}`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">{stat.label}</p>
              <p className="text-2xl font-bold text-white">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Controls & Table */}
      <div className="glass-card rounded-2xl border border-white/5 overflow-hidden flex flex-col min-h-[500px]">
        {/* Toolbar */}
        <div className="p-4 border-b border-white/5 flex flex-col md:flex-row gap-4 justify-between items-center bg-white/5">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search users by name or email..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0f172a] border border-slate-700/50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white focus:ring-2 focus:ring-indigo-500/50 outline-none"
            />
          </div>
          
          <div className="flex gap-2 w-full md:w-auto">
             <div className="relative">
               <select 
                 value={roleFilter}
                 onChange={(e) => setRoleFilter(e.target.value as any)}
                 className="appearance-none bg-[#0f172a] border border-slate-700/50 rounded-xl px-4 py-2.5 text-sm text-white focus:border-indigo-500 outline-none pr-8 cursor-pointer"
               >
                 <option value="all">All Roles</option>
                 <option value="admin">Admin</option>
                 <option value="manager">Manager</option>
                 <option value="editor">Editor</option>
                 <option value="viewer">Viewer</option>
               </select>
               <Filter className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500 pointer-events-none" />
             </div>
             
             <div className="relative">
               <select 
                 value={statusFilter}
                 onChange={(e) => setStatusFilter(e.target.value as any)}
                 className="appearance-none bg-[#0f172a] border border-slate-700/50 rounded-xl px-4 py-2.5 text-sm text-white focus:border-indigo-500 outline-none pr-8 cursor-pointer"
               >
                 <option value="all">All Status</option>
                 <option value="active">Active</option>
                 <option value="pending">Pending</option>
                 <option value="suspended">Suspended</option>
               </select>
               <Activity className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-500 pointer-events-none" />
             </div>
          </div>
        </div>

        {/* User Table */}
        <div className="flex-1 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#0f172a] text-xs font-bold text-slate-500 uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Allocated Agents</th>
                <th className="px-6 py-4">Last Active</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredUsers.length > 0 ? (
                filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full border border-white/10 bg-slate-800" />
                        <div>
                          <p className="font-bold text-white text-sm">{user.name}</p>
                          <p className="text-xs text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase border ${getRoleBadgeColor(user.role)}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${getStatusColor(user.status)}`} />
                        <span className="text-sm text-slate-300 capitalize">{user.status}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex -space-x-2">
                         {user.assignedAgents.length > 0 ? (
                           user.assignedAgents.slice(0, 3).map((agentId, i) => {
                             const agent = agents.find(a => a.id === agentId);
                             return (
                               <div key={i} className="w-7 h-7 rounded-full border border-slate-900 bg-slate-800 flex items-center justify-center text-[10px] text-white overflow-hidden" title={agent?.name}>
                                 {agent?.avatar ? <img src={agent.avatar} className="w-full h-full object-cover" /> : <Cpu className="w-3 h-3" />}
                               </div>
                             );
                           })
                         ) : (
                           <span className="text-xs text-slate-600 italic">None</span>
                         )}
                         {user.assignedAgents.length > 3 && (
                           <div className="w-7 h-7 rounded-full border border-slate-900 bg-slate-800 flex items-center justify-center text-[9px] text-slate-400 font-bold">
                             +{user.assignedAgents.length - 3}
                           </div>
                         )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500 font-mono">
                      {user.lastActive}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleOpenModal(user)}
                          className="p-2 rounded-lg bg-white/5 hover:bg-indigo-500/20 text-slate-400 hover:text-indigo-400 transition-colors"
                          title="Edit User"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteUser(user.id)}
                          className="p-2 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-colors"
                          title="Delete User"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    <div className="flex flex-col items-center gap-3">
                      <Search className="w-10 h-10 opacity-20" />
                      <p>No users found matching your filters.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#1e293b] w-full max-w-2xl rounded-2xl shadow-2xl border border-white/10 flex flex-col max-h-[90vh] animate-slide-up">
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-[#0f172a]">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                {editingUser ? <Edit className="w-5 h-5 text-indigo-400" /> : <UserPlus className="w-5 h-5 text-indigo-400" />}
                {editingUser ? 'Edit User Profile' : 'Add New Team Member'}
              </h3>
              <button onClick={handleCloseModal} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-8 overflow-y-auto custom-scrollbar space-y-6">
               {/* Profile Info */}
               <div className="grid grid-cols-2 gap-6">
                 <div className="space-y-2">
                   <label className="text-xs font-bold text-slate-500 uppercase">Full Name</label>
                   <input 
                      type="text"
                      className="w-full bg-[#0f172a] border border-slate-700/50 rounded-xl px-4 py-3 text-white focus:border-indigo-500 outline-none"
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                   />
                 </div>
                 <div className="space-y-2">
                   <label className="text-xs font-bold text-slate-500 uppercase">Email Address</label>
                   <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input 
                          type="email"
                          className="w-full bg-[#0f172a] border border-slate-700/50 rounded-xl pl-10 pr-4 py-3 text-white focus:border-indigo-500 outline-none"
                          value={formData.email}
                          onChange={(e) => setFormData({...formData, email: e.target.value})}
                      />
                   </div>
                 </div>
               </div>

               {/* Role & Status */}
               <div className="grid grid-cols-2 gap-6">
                 <div className="space-y-2">
                   <label className="text-xs font-bold text-slate-500 uppercase">System Role</label>
                   <select 
                      className="w-full bg-[#0f172a] border border-slate-700/50 rounded-xl px-4 py-3 text-white focus:border-indigo-500 outline-none appearance-none"
                      value={formData.role}
                      onChange={(e) => setFormData({...formData, role: e.target.value as UserRole})}
                   >
                     <option value="viewer">Viewer (Read Only)</option>
                     <option value="editor">Editor (Can Publish)</option>
                     <option value="manager">Manager (Can Config)</option>
                     <option value="admin">Admin (Full Access)</option>
                   </select>
                 </div>
                 <div className="space-y-2">
                   <label className="text-xs font-bold text-slate-500 uppercase">Account Status</label>
                   <select 
                      className="w-full bg-[#0f172a] border border-slate-700/50 rounded-xl px-4 py-3 text-white focus:border-indigo-500 outline-none appearance-none"
                      value={formData.status}
                      onChange={(e) => setFormData({...formData, status: e.target.value as UserStatus})}
                   >
                     <option value="active">Active</option>
                     <option value="pending">Pending Invite</option>
                     <option value="suspended">Suspended</option>
                   </select>
                 </div>
               </div>
               
               {/* Resource Allocation */}
               <div className="pt-4 border-t border-white/5">
                 <h4 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                   <Cpu className="w-4 h-4 text-indigo-400" />
                   Agent Allocation
                 </h4>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-40 overflow-y-auto custom-scrollbar p-1">
                    {agents.map(agent => (
                      <div 
                        key={agent.id}
                        onClick={() => toggleAgentAllocation(agent.id)}
                        className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                          formData.assignedAgents?.includes(agent.id)
                          ? 'bg-indigo-600/20 border-indigo-500/50'
                          : 'bg-[#0f172a] border-white/5 hover:border-white/10'
                        }`}
                      >
                         <div className="w-8 h-8 rounded-lg bg-slate-800 overflow-hidden">
                           <img src={agent.avatar} alt="bot" className="w-full h-full object-cover" />
                         </div>
                         <div className="flex-1 min-w-0">
                           <p className={`text-sm font-medium truncate ${formData.assignedAgents?.includes(agent.id) ? 'text-indigo-200' : 'text-slate-300'}`}>{agent.name}</p>
                           <p className="text-[10px] text-slate-500 truncate">{agent.role}</p>
                         </div>
                         {formData.assignedAgents?.includes(agent.id) && (
                           <CheckCircle className="w-4 h-4 text-indigo-400" />
                         )}
                      </div>
                    ))}
                    {agents.length === 0 && (
                      <p className="text-slate-500 text-xs col-span-2 text-center py-4">No agents available to allocate.</p>
                    )}
                 </div>
               </div>

               {/* Password Reset Mock */}
               {editingUser && (
                 <div className="bg-rose-500/5 border border-rose-500/10 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <h5 className="text-rose-400 font-bold text-sm flex items-center gap-2">
                        <Lock className="w-4 h-4" /> Reset Credentials
                      </h5>
                      <p className="text-xs text-slate-500 mt-1">Send a password reset email to the user.</p>
                    </div>
                    <button className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/20 rounded-lg text-xs font-bold transition-colors">
                      Send Reset Link
                    </button>
                 </div>
               )}
            </div>

            <div className="p-6 border-t border-white/10 bg-[#0f172a] flex justify-end gap-3">
               <button 
                 onClick={handleCloseModal}
                 className="px-6 py-2.5 text-slate-400 hover:text-white font-medium transition-colors"
               >
                 Cancel
               </button>
               <button 
                 onClick={handleSaveUser}
                 className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-lg hover:shadow-emerald-500/25 font-bold transition-all flex items-center gap-2"
               >
                 <Save className="w-4 h-4" />
                 Save Changes
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;