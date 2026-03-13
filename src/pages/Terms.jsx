import React from 'react';

const Terms = () => {
  return (
    <div className="p-6 max-w-4xl mx-auto font-sans text-gray-800">
      <h1 className="text-3xl font-bold mb-4">Termos de Uso e Segurança de Dados</h1>
      <p className="mb-4">
        Este sistema respeita a privacidade e proteção de dados dos usuários de acordo com a Lei Geral de Proteção de Dados (LGPD). 
        Todos os dados pessoais coletados são utilizados apenas para fins de gestão de clientes e melhoria dos serviços.
      </p>
      <p className="mb-4">
        Nenhuma informação será compartilhada com terceiros sem consentimento prévio. Garantimos a segurança das informações armazenadas através de práticas de criptografia e controle de acesso.
      </p>
      <p>
        Ao utilizar este sistema, você concorda com o uso e proteção de seus dados conforme descrito acima.
      </p>
    </div>
  );
};

export default Terms;