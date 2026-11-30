import React, { useState } from 'react';
import { useToast } from '@chakra-ui/react';
import { ICONS } from '../icons';
import { FIELD_CLASS } from '../features/Visitor/InputField';
import { useDestinations } from '../../hooks/useDestinations';

const DestinationManager = () => {
  const { destinations, loading, addDestination, removeDestination, resetToDefaults } = useDestinations();
  const [newDestination, setNewDestination] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const toast = useToast();

  const showError = (title) => toast({ status: 'error', title, duration: 6000, isClosable: true });

  const handleAdd = async () => {
    if (!newDestination.trim()) return;

    setIsAdding(true);
    const result = await addDestination(newDestination.trim());
    
    if (result.success) {
      setNewDestination('');
    } else {
      showError('Erro ao adicionar destino: ' + result.error);
    }
    setIsAdding(false);
  };

  const handleRemove = async (destination) => {
    if (window.confirm(`Deseja realmente remover o destino "${destination}"?`)) {
      const result = await removeDestination(destination);
      if (!result.success) {
        showError('Erro ao remover destino: ' + result.error);
      }
    }
  };

  const handleReset = async () => {
    if (window.confirm('Deseja restaurar os destinos padrão? Esta ação irá remover todos os destinos personalizados.')) {
      const result = await resetToDefaults();
      if (!result.success) {
        showError('Erro ao restaurar destinos: ' + result.error);
      }
    }
  };

  if (loading) {
    return (
      <div className="bg-white shadow rounded-lg p-6 mb-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            <div className="h-10 bg-gray-200 rounded"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white shadow rounded-lg p-6 mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center">
          <ICONS.destino aria-hidden="true" className="h-5 w-5 text-brand-500 mr-2" />
          <h2 className="text-lg font-semibold text-gray-900">
            Seções de Destino
          </h2>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-2 px-3 py-1 min-h-[44px] md:min-h-0 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
          title="Restaurar destinos padrão"
        >
          <ICONS.desfazer aria-hidden="true" className="text-xs" />
          Restaurar Padrão
        </button>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        Gerencie as seções de destino disponíveis para visitantes
      </p>

      {/* Input para adicionar novo destino */}
      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={newDestination}
          onChange={(e) => setNewDestination(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleAdd()}
          placeholder="Adicionar nova seção..."
          aria-label="Nova seção de destino"
          className={`flex-1 ${FIELD_CLASS}`}
          maxLength={50}
          disabled={isAdding}
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={!newDestination.trim() || isAdding}
          className="flex items-center gap-2 px-4 py-2 min-h-[44px] bg-brand-500 hover:bg-brand-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
        >
          <ICONS.novo aria-hidden="true" />
          {isAdding ? 'Adicionando...' : 'Adicionar'}
        </button>
      </div>

      {/* Lista de destinos */}
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {destinations.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <ICONS.destino aria-hidden="true" className="h-12 w-12 mx-auto mb-2 opacity-30" />
            <p>Nenhuma seção de destino cadastrada</p>
          </div>
        ) : (
          destinations.map((destination, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-200 transition-colors"
            >
              <span className="font-medium text-gray-700">{destination}</span>
              <button
                type="button"
                onClick={() => handleRemove(destination)}
                className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center text-danger-700 hover:bg-danger-50 rounded-lg transition-colors"
                title="Remover destino"
                aria-label={`Remover destino ${destination}`}
              >
                <ICONS.excluir aria-hidden="true" />
              </button>
            </div>
          ))
        )}
      </div>

      <div className="mt-4 p-3 bg-brand-50 border border-brand-200 rounded-lg">
        <p className="text-xs text-brand-800">
          <strong>Dica:</strong> Estas seções aparecerão nos formulários de registro e agendamento de visitantes.
        </p>
      </div>
    </div>
  );
};

export default DestinationManager;
