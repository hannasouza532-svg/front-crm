import React, { useState, useEffect } from 'react';

const Contacts = () => {
  // Estado para Contatos
  const [contacts, setContacts] = useState([]);
  // Estados para Filtros e Busca
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [companyFilter, setCompanyFilter] = useState('');
  // Estados dos Modais
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  
  // Contato Ativo
  const [currentContact, setCurrentContact] = useState({
    id: '', name: '', email: '', phone: '', company: '', status: 'Lead', notes: '', interactions: []
  });

  // Carregar dados do LocalStorage
  useEffect(() => {
    const savedContacts = localStorage.getItem('crm_contacts_v2');
    if (savedContacts) {
      setContacts(JSON.parse(savedContacts));
    } else {
      setContacts([]); // tabela inicia vazia
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('crm_contacts_v2', JSON.stringify(contacts));
  }, [contacts]);

  // Lógica de Filtros
  const uniqueCompanies = [...new Set(contacts.map(c => c.company))].filter(Boolean);
  const filteredContacts = contacts.filter(contact => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      contact.name.toLowerCase().includes(term) ||
      contact.email.toLowerCase().includes(term) ||
      (contact.company && contact.company.toLowerCase().includes(term));
    const matchesStatus = statusFilter ? contact.status === statusFilter : true;
    const matchesCompany = companyFilter ? contact.company === companyFilter : true;
    return matchesSearch && matchesStatus && matchesCompany;
  });

  // Form Handlers
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCurrentContact(prev => ({ ...prev, [name]: value }));
  };

  const handleSaveContact = (e) => {
    e.preventDefault();
    if (modalMode === 'create') {
      const newContact = { ...currentContact, id: Date.now(), interactions: [] };
      setContacts([...contacts, newContact]);
    } else {
      setContacts(contacts.map(c => c.id === currentContact.id ? currentContact : c));
    }
    closeFormModal();
  };

  const handleDeleteConfirm = () => {
    setContacts(contacts.filter(c => c.id !== currentContact.id));
    closeDeleteModal();
  };

  // Funções de Modal
  const openCreateModal = () => {
    setModalMode('create');
    setCurrentContact({ id: '', name: '', email: '', phone: '', company: '', status: 'Lead', notes: '', interactions: [] });
    setIsFormModalOpen(true);
  };

  const openEditModal = (contact) => {
    setModalMode('edit');
    setCurrentContact(contact);
    setIsFormModalOpen(true);
  };

  const openViewModal = (contact) => {
    setCurrentContact(contact);
    setIsViewModalOpen(true);
  };

  const openDeleteModal = (contact) => {
    setCurrentContact(contact);
    setIsDeleteModalOpen(true);
  };

  const closeFormModal = () => setIsFormModalOpen(false);
  const closeViewModal = () => setIsViewModalOpen(false);
  const closeDeleteModal = () => setIsDeleteModalOpen(false);

  // Helper para cor do Status
  const getStatusColor = (status) => {
    switch(status) {
      case 'Cliente': return 'bg-green-100 text-green-800';
      case 'Lead': return 'bg-blue-100 text-blue-800';
      case 'Inativo': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto font-sans text-gray-800">
      {/* Navbarzinha */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-6 gap-4">
        <nav className="text-sm text-gray-500 font-medium tracking-wide">
          Menu Principal <span className="mx-2 text-gray-400">&gt;</span> <span className="text-gray-900">Contatos</span>
        </nav>
        <button 
          onClick={openCreateModal}
          className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors shadow-sm flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Novo Contato
        </button>
      </div>

      {/* ...restante do JSX da tabela, modais e filtros permanece igual... */}
    </div>
  );
};

export default Contacts;