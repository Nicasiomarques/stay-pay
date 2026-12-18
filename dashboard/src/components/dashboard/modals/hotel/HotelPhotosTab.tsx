import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Camera, Plus, Star, X, Image as ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HotelPhotosTabProps {
  images: string[];
  thumbnailIndex: number;
  onAddImage: (image: string) => void;
  onRemoveImage: (image: string) => void;
  onSetThumbnail: (index: number) => void;
}

export function HotelPhotosTab({ images, thumbnailIndex, onAddImage, onRemoveImage, onSetThumbnail }: HotelPhotosTabProps) {
  const [newImage, setNewImage] = useState('');

  const handleAddImage = () => {
    if (newImage && !images.includes(newImage)) {
      onAddImage(newImage);
      setNewImage('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-100 bg-gradient-to-br from-white to-gray-50/50 p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700"><Camera className="h-4 w-4 text-cyan-500" />Adicionar Fotos</div>
        <div className="flex gap-2">
          <Input value={newImage} onChange={(e) => setNewImage(e.target.value)} placeholder="Cole a URL da imagem..." onKeyDown={(e) => e.key === 'Enter' && handleAddImage()} className="h-11" />
          <Button type="button" onClick={handleAddImage} size="icon" disabled={!newImage} className="h-11 w-11 flex-shrink-0" aria-label="Adicionar imagem"><Plus className="h-4 w-4" aria-hidden="true" /></Button>
        </div>
        <p className="form-hint">A primeira foto será usada como capa. Clique na estrela para mudar.</p>
      </div>
      {images.length > 0 ? (
        <div className="grid grid-cols-2 gap-4">
          {images.map((image, index) => (
            <div key={index} className="relative group rounded-xl overflow-hidden">
              <div className={cn("aspect-video overflow-hidden bg-gray-100", index === thumbnailIndex && "ring-2 ring-amber-400 ring-offset-2 ring-offset-white rounded-xl")}>
                <img src={image} alt={`Hotel ${index + 1}`} className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/400x300?text=Imagem+inválida'; }} />
              </div>
              {index === thumbnailIndex && (
                <div className="absolute top-2 left-2 bg-amber-400 text-white text-xs font-bold px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm"><Star className="h-3 w-3 fill-white" />Capa</div>
              )}
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all duration-200 rounded-xl" />
              <div className="absolute top-2 right-2 flex gap-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 group-focus-within:opacity-100 transition-opacity">
                {index !== thumbnailIndex && (
                  <button type="button" onClick={() => onSetThumbnail(index)} className="bg-amber-500 text-white rounded-lg p-2 hover:bg-amber-600 shadow-sm transition-all" title="Definir como capa"><Star className="h-3.5 w-3.5" /></button>
                )}
                <button type="button" onClick={() => onRemoveImage(image)} className="bg-red-500 text-white rounded-lg p-2 hover:bg-red-600 shadow-sm transition-all" title="Remover" aria-label="Remover imagem"><X className="h-3.5 w-3.5" aria-hidden="true" /></button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state"><ImageIcon className="empty-state-icon" /><p className="empty-state-text">Nenhuma foto adicionada. Cole URLs de imagens acima.</p></div>
      )}
    </div>
  );
}