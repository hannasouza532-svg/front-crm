import React from 'react';

const Support = () => {
  return (
    <div className="p-6 max-w-7xl mx-auto font-sans text-gray-800">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Suporte ao Cliente</h1>
        <p className="mt-1 text-gray-600">Envie dúvidas, solicite ajuda ou abra tickets para nossa equipe de suporte.</p>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Assunto</label>
            <input type="text" className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mensagem</label>
            <textarea rows="5" className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none resize-none"></textarea>
          </div>
          <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">Enviar</button>
        </form>
      </div>
    </div>
  );
};

export default Support;