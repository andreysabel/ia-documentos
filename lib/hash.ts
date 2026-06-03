// Funciones de hash para servidor (Node.js)
export function calculateSHA256(buffer: Buffer): string {
  // Esta función solo se usa en el servidor
  const crypto = require('crypto');
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

export async function calculateSHA256Stream(stream: ReadableStream<Uint8Array>): Promise<string> {
  // Esta función solo se usa en el servidor
  const crypto = require('crypto');
  const hash = crypto.createHash('sha256');

  const reader = stream.getReader();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      hash.update(value);
    }
  } finally {
    reader.releaseLock();
  }

  return hash.digest('hex');
}

// Función de hash para cliente (navegador)
export async function calculateFileHash(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();

  // Usar la API global de crypto del navegador (Web Crypto API)
  const hashBuffer = await (globalThis.crypto || (window as any).crypto).subtle.digest('SHA-256', buffer);

  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
