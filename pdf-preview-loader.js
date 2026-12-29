window.gesPdfRendererReady = import('./pdf-preview.js')
  .then(module => ({ renderPreview: module.renderPreview, renderPrintPages: module.renderPrintPages }))
  .catch(error => {
    console.error('Falha ao carregar o renderizador PDF local:', error);
    return { loadError: error };
  });
