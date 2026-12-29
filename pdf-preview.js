import * as pdfjsLib from './node_modules/pdfjs-dist/legacy/build/pdf.mjs';

const dist = new URL('./node_modules/pdfjs-dist/', import.meta.url);
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('legacy/build/pdf.worker.mjs', dist).href;
const options = {
  cMapUrl: new URL('cmaps/', dist).href,
  cMapPacked: true,
  standardFontDataUrl: new URL('standard_fonts/', dist).href,
  isEvalSupported: false,
  useSystemFonts: true,
};

async function openDocument(blob) {
  const data = new Uint8Array(await blob.arrayBuffer());
  return pdfjsLib.getDocument({ ...options, data }).promise;
}

function createCanvas(viewport, pixelRatio) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { alpha: false });
  canvas.width = Math.ceil(viewport.width * pixelRatio);
  canvas.height = Math.ceil(viewport.height * pixelRatio);
  canvas.style.width = `${Math.ceil(viewport.width)}px`;
  canvas.style.height = `${Math.ceil(viewport.height)}px`;
  return { canvas, context };
}

export async function renderPreview(blob, container, isCurrent = () => true) {
  const doc = await openDocument(blob);
  try {
    if (!isCurrent()) return;
    container.replaceChildren();
    for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
      if (!isCurrent()) return;
      const page = await doc.getPage(pageNumber);
      const base = page.getViewport({ scale: 1 });
      const availableWidth = Math.max(280, container.clientWidth - 32);
      const scale = Math.min(1.35, availableWidth / base.width);
      const viewport = page.getViewport({ scale });
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      const { canvas, context } = createCanvas(viewport, ratio);
      const wrapper = document.createElement('div');
      wrapper.className = 'pdf-preview-page';
      wrapper.setAttribute('aria-label', `Página ${pageNumber} de ${doc.numPages}`);
      wrapper.append(canvas);
      container.append(wrapper);
      await page.render({ canvasContext: context, viewport, transform: ratio === 1 ? null : [ratio, 0, 0, ratio, 0, 0] }).promise;
      page.cleanup();
    }
    return doc.numPages;
  } finally {
    await doc.destroy();
  }
}

export async function renderPrintPages(blob, root) {
  const doc = await openDocument(blob);
  try {
    const article = document.createElement('article');
    article.className = 'print-sheet pdf-print-sheet';
    for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
      const page = await doc.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 1.35 });
      const { canvas, context } = createCanvas(viewport, 1.35);
      canvas.className = 'pdf-print-canvas';
      const wrapper = document.createElement('section');
      wrapper.className = 'pdf-print-page';
      wrapper.setAttribute('aria-label', `Página ${pageNumber} de ${doc.numPages}`);
      wrapper.append(canvas);
      article.append(wrapper);
      await page.render({ canvasContext: context, viewport, transform: [1.35, 0, 0, 1.35, 0, 0] }).promise;
      page.cleanup();
    }
    root.replaceChildren(article);
    return doc.numPages;
  } finally {
    await doc.destroy();
  }
}
