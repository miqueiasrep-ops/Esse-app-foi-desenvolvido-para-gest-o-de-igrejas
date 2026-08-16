import React, { useState, useRef } from 'react';
import { Camera, Upload, X, RefreshCw, Check, Image as ImageIcon } from 'lucide-react';

interface PhotoUploadControlProps {
  value?: string;
  onChange: (photoUrl: string) => void;
  label?: string;
}

export const PhotoUploadControl: React.FC<PhotoUploadControlProps> = ({
  value,
  onChange,
  label = "Foto de Perfil"
}) => {
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const startCamera = async () => {
    setCameraError(null);
    setCapturedImage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
        audio: false
      });
      setCameraStream(stream);
      setIsCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(err => console.error("Error playing video:", err));
        }
      }, 100);
    } catch (err: any) {
      console.error("Camera access error:", err);
      setCameraError("Não foi possível acessar a câmera. Verifique as permissões do seu navegador.");
      setIsCameraOpen(true);
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => track.stop());
      setCameraStream(null);
    }
    setIsCameraOpen(false);
    setCapturedImage(null);
    setCameraError(null);
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 400;
    canvas.height = video.videoHeight || 400;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setCapturedImage(dataUrl);
    }
  };

  const confirmCapturedPhoto = () => {
    if (capturedImage) {
      onChange(capturedImage);
      stopCamera();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onChange(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-2">
      {label && <label className="block font-semibold text-slate-700 text-xs sm:text-sm mb-1">{label}</label>}

      <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded-xl">
        <div className="relative w-14 h-14 rounded-full bg-slate-200 border-2 border-indigo-500/20 overflow-hidden shrink-0 flex items-center justify-center font-bold text-slate-500 text-base shadow-xs">
          {value ? (
            <img src={value} alt="Foto de perfil" className="w-full h-full object-cover" />
          ) : (
            <Camera className="w-6 h-6 text-slate-400" />
          )}
        </div>

        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={startCamera}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>Tirar Foto</span>
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold text-xs rounded-lg transition-colors flex items-center gap-1.5 shadow-xs"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Escolher Arquivo</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />

            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="px-2.5 py-1.5 bg-white border border-red-200 text-red-600 hover:bg-red-50 font-semibold text-xs rounded-lg transition-colors"
              >
                Remover
              </button>
            )}
          </div>

          <input
            type="url"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Ou cole o link da imagem (https://...)"
            className="w-full px-2.5 py-1 border border-slate-200 rounded-lg text-xs text-slate-800 focus:ring-2 focus:ring-indigo-600 focus:outline-none bg-white"
          />
        </div>
      </div>

      {/* Modal de Câmera */}
      {isCameraOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <Camera className="w-4 h-4 text-indigo-400" />
                <span>Capturar Foto pela Câmera</span>
              </div>
              <button
                type="button"
                onClick={stopCamera}
                className="p-1 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 space-y-4">
              {cameraError ? (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs sm:text-sm space-y-2">
                  <p className="font-semibold">{cameraError}</p>
                  <p className="text-slate-600">Alternativamente, você pode selecionar uma foto da galeria ou arquivo.</p>
                </div>
              ) : capturedImage ? (
                <div className="space-y-3">
                  <div className="relative aspect-square w-full max-w-xs mx-auto rounded-xl overflow-hidden bg-slate-100 border-2 border-indigo-500 shadow-md">
                    <img src={capturedImage} alt="Foto capturada" className="w-full h-full object-cover" />
                  </div>
                  <p className="text-center text-xs text-slate-500 font-medium">Foto capturada! Deseja usar esta imagem?</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="relative aspect-square w-full max-w-xs mx-auto rounded-xl overflow-hidden bg-slate-900 shadow-md">
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover transform -scale-x-100"
                    />
                  </div>
                  <p className="text-center text-xs text-slate-500 font-medium">Posicione o rosto no centro do quadro</p>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                {capturedImage ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setCapturedImage(null)}
                      className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Tirar Outra</span>
                    </button>
                    <button
                      type="button"
                      onClick={confirmCapturedPhoto}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl transition-colors flex items-center gap-1.5 shadow-sm"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Usar Esta Foto</span>
                    </button>
                  </>
                ) : !cameraError ? (
                  <button
                    type="button"
                    onClick={capturePhoto}
                    className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm rounded-xl transition-colors flex items-center justify-center gap-2 shadow-md"
                  >
                    <Camera className="w-4 h-4" />
                    <span>Capturar Foto</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold text-xs rounded-xl hover:bg-slate-300"
                  >
                    Fechar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
