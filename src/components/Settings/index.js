import React from 'react';
import { useNavigate } from 'react-router-dom';
import DestinationManager from './DestinationManager';
import { ICONS } from '../icons';
import { useAuth } from '../../context/AuthContext';

const Settings = () => {
  const navigate = useNavigate();
  const { user, isLoading: authLoading } = useAuth();

  // Apenas S2 gerencia as configurações
  const hasPermission = user?.role === 'S2';

  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <ICONS.configuracoes aria-hidden="true" className="animate-spin h-12 w-12 text-brand-500 mx-auto mb-4" />
          <p className="text-gray-600">Carregando configurações...</p>
        </div>
      </div>
    );
  }

  if (!hasPermission) {
    return (
      <div className="min-h-screen bg-gray-100 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="mb-4 -ml-3 px-3 flex items-center min-h-[44px] rounded-full text-gray-600 hover:text-gray-900 hover:bg-gray-200 transition-colors"
          >
            <ICONS.voltar aria-hidden="true" className="mr-2" />
            <span className="font-medium">Voltar</span>
          </button>

          <div className="bg-warning-50 border-l-4 border-warning-500 p-6 rounded-lg shadow">
            <div className="flex">
              <ICONS.aviso aria-hidden="true" className="h-6 w-6 text-warning-500 mr-3 flex-shrink-0" />
              <div>
                <h3 className="text-lg font-medium text-warning-900">Acesso Negado</h3>
                <p className="mt-2 text-sm text-warning-800">
                  Apenas usuários com perfil <strong>S2</strong> podem alterar as configurações.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="mb-4 -ml-3 px-3 flex items-center min-h-[44px] rounded-full text-gray-600 hover:text-gray-900 hover:bg-gray-200 transition-colors group"
        >
          <ICONS.voltar aria-hidden="true" className="mr-2 group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium">Voltar</span>
        </button>

        <div className="bg-white shadow rounded-lg p-6 mb-6">
          <div className="flex items-center">
            <ICONS.configuracoes aria-hidden="true" className="h-8 w-8 text-brand-500 mr-3" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Configurações do Sistema</h1>
              <p className="text-sm text-gray-600 mt-1">Gerencie as seções de destino</p>
            </div>
          </div>
        </div>

        <DestinationManager />

        <div className="bg-brand-50 border border-brand-200 rounded-lg p-4 mb-6">
          <div className="flex">
            <ICONS.info aria-hidden="true" className="h-5 w-5 text-brand-500 mr-3 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-brand-800">
              <p className="font-medium mb-1">Logo, imagem de fundo e título</p>
              <p className="text-brand-800">
                A identidade visual é definida na instalação do sistema (pasta <code>branding</code> e
                arquivo <code>.env</code> do servidor), e não mais por esta tela. Para alterar, peça ao
                responsável pelo servidor.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
