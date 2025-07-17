import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Hook para detectar mudanças de página/navegação e executar callback de refresh
 * Resolve o problema de dados não carregarem automaticamente ao navegar entre módulos
 */
export const usePageRefresh = (refreshCallback: () => void | Promise<void>, deps: any[] = []) => {
  const location = useLocation();
  const previousLocationRef = useRef<string>('');
  const hasInitializedRef = useRef(false);

  useEffect(() => {
    const currentPath = location.pathname;
    
    // Na primeira renderização, apenas armazenar o path atual
    if (!hasInitializedRef.current) {
      previousLocationRef.current = currentPath;
      hasInitializedRef.current = true;
      console.log('🔄 Inicializando hook de refresh para:', currentPath);
      return;
    }

    // Se mudou de página, executar refresh
    if (previousLocationRef.current !== currentPath) {
      console.log('🔄 Navegação detectada:', previousLocationRef.current, '->', currentPath);
      console.log('🔄 Executando refresh automático dos dados...');
      
      // Executar o callback de refresh
      const result = refreshCallback();
      
      // Se retornou Promise, aguardar
      if (result && typeof result.then === 'function') {
        result.catch(error => {
          console.error('❌ Erro ao executar refresh automático:', error);
        });
      }
      
      // Atualizar referência
      previousLocationRef.current = currentPath;
    }
  }, [location.pathname, refreshCallback, ...deps]);

  // Também executar refresh quando a página ficar visível novamente
  useEffect(() => {
    const handleFocus = () => {
      console.log('🔄 Página focada novamente, executando refresh...');
      const result = refreshCallback();
      if (result && typeof result.then === 'function') {
        result.catch(error => {
          console.error('❌ Erro ao executar refresh por foco:', error);
        });
      }
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [refreshCallback, ...deps]);

  // Executar refresh a cada 30 segundos quando a página está ativa
  useEffect(() => {
    const interval = setInterval(() => {
      if (!document.hidden) {
        console.log('🔄 Refresh automático periódico...');
        const result = refreshCallback();
        if (result && typeof result.then === 'function') {
          result.catch(error => {
            console.error('❌ Erro ao executar refresh periódico:', error);
          });
        }
      }
    }, 30000); // 30 segundos

    return () => clearInterval(interval);
  }, [refreshCallback, ...deps]);
};