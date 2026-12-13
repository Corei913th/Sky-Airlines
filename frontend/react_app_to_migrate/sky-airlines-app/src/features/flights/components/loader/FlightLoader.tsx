
import { Plane } from 'lucide-react';

export default function FlightLoader() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-transparent">
      <div className="relative">
        {/* Avion animé */}
        <div className="flex items-center gap-6">
          <div className="animate-flight">
            <Plane className="w-12 h-12 text-blue-600" />
          </div>
          
          {/* Points animés */}
          <div className="flex gap-3">
            <div className="w-3 h-3 bg-blue-600 rounded-full animate-dot-pulse" style={{ animationDelay: '0s' }}></div>
            <div className="w-3 h-3 bg-blue-600 rounded-full animate-dot-pulse" style={{ animationDelay: '0.2s' }}></div>
            <div className="w-3 h-3 bg-blue-600 rounded-full animate-dot-pulse" style={{ animationDelay: '0.4s' }}></div>
          </div>
        </div>

        {/* Texte de chargement */}
        <p className="mt-8 text-center text-gray-600 font-medium">
          Chargement...
        </p>
      </div>

      <style>{`
        @keyframes flight {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-8px);
          }
        }

        @keyframes dot-pulse {
          0%, 100% {
            opacity: 0.2;
            transform: scale(0.8);
          }
          50% {
            opacity: 1;
            transform: scale(1.2);
          }
        }

        .animate-flight {
          animation: flight 2s ease-in-out infinite;
        }

        .animate-dot-pulse {
          animation: dot-pulse 1.5s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}