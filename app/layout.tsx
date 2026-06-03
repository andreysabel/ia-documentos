import type { Metadata } from 'next';
import { GlobalProvider } from '@/context/GlobalContext';
import './globals.css';

export const metadata: Metadata = {
  title: 'IA Documentos',
  description: 'Sistema profesional de gestión y almacenamiento de archivos',
  viewport: 'width=device-width, initial-scale=1',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="bg-white text-gray-900">
        <GlobalProvider>
          <div className="flex flex-col min-h-screen">
            {/* Header */}
            <header className="border-b border-gray-200 bg-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900">
                      IA Documentos
                    </h1>
                    <p className="text-sm text-gray-600 mt-1">
                      Sistema de gestión profesional de archivos
                    </p>
                  </div>
                  <nav className="flex gap-8">
                    <a
                      href="/"
                      className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
                    >
                      Subir Archivo
                    </a>
                    <a
                      href="/gallery"
                      className="text-sm font-medium text-gray-700 hover:text-blue-600 transition-colors"
                    >
                      Galería
                    </a>
                  </nav>
                </div>
              </div>
            </header>

            {/* Main Content */}
            <main className="flex-1">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {children}
              </div>
            </main>

            {/* Footer */}
            <footer className="border-t border-gray-200 bg-gray-50 mt-12">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">
                      Acerca de
                    </h3>
                    <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                      Sistema profesional para la gestión segura y eficiente de tus documentos.
                    </p>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">
                      Características
                    </h3>
                    <ul className="mt-2 space-y-2 text-sm text-gray-600">
                      <li>✓ Upload Drag & Drop</li>
                      <li>✓ De-duplicación automática</li>
                      <li>✓ Búsqueda avanzada</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900">
                      Límites
                    </h3>
                    <ul className="mt-2 space-y-2 text-sm text-gray-600">
                      <li>• Máximo 100 MB por archivo</li>
                      <li>• Hasta 20 tags por archivo</li>
                      <li>• Descarga: 15 min de expiración</li>
                    </ul>
                  </div>
                </div>
                <div className="pt-8 border-t border-gray-200 text-center text-sm text-gray-600">
                  <p>&copy; 2026 IA Documentos. Todos los derechos reservados.</p>
                </div>
              </div>
            </footer>
          </div>
        </GlobalProvider>
      </body>
    </html>
  );
}
