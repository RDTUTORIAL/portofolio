import { createContext, useContext } from 'react';

export const SecretsContext = createContext(null);

export const useSecrets = () => {
  const context = useContext(SecretsContext);
  if (!context) throw new Error('useSecrets must be used within a SecretsProvider');
  return context;
};
