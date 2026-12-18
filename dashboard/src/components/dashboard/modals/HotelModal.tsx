import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  CheckCircle2, Loader2, Save, AlertTriangle, Building2,
} from 'lucide-react';
import type { Hotel, Offer, HotelFormData } from '@/types/api';
import { cn } from '@/lib/utils';
import { hotelInfoSchema, type HotelInfoFormData, TABS } from './hotel/constants';
import { HotelInfoTab } from './hotel/HotelInfoTab';
import { HotelServicesTab } from './hotel/HotelServicesTab';
import { HotelPhotosTab } from './hotel/HotelPhotosTab';
import { HotelOffersTab } from './hotel/HotelOffersTab';
import { HotelRoomsTab } from './hotel/HotelRoomsTab';

interface HotelModalProps {
  hotel?: Hotel;
  open: boolean;
  onClose: () => void;
  onSave: (data: HotelFormData) => Promise<void>;
  loading?: boolean;
}

export function HotelModal({ hotel, open, onClose, onSave, loading }: HotelModalProps) {
  const [activeTab, setActiveTab] = useState('info');
  const [categories, setCategories] = useState<string[]>([]);
  const [thumbnailIndex, setThumbnailIndex] = useState(0);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [showConfirmBar, setShowConfirmBar] = useState(false);

  const initialSnapshot = useRef<{
    name: string; description: string; location: string;
    categories: string[];
    offers: Offer[]; images: string[]; thumbnailIndex: number;
  } | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isValid },
  } = useForm<HotelInfoFormData>({
    resolver: zodResolver(hotelInfoSchema),
    mode: 'onChange',
    defaultValues: { name: '', description: '', location: '', image: '' },
  });

  const watchedValues = watch(['name', 'description', 'location']);

  useEffect(() => {
    if (!initialSnapshot.current) return;
    const [name, description, location] = watchedValues || ['', '', ''];
    const snap = initialSnapshot.current;
    const hasChangesNow =
      name !== snap.name ||
      (description || '') !== (snap.description || '') ||
      location !== snap.location ||
      JSON.stringify(categories) !== JSON.stringify(snap.categories) ||
      JSON.stringify(offers) !== JSON.stringify(snap.offers) ||
      JSON.stringify(images) !== JSON.stringify(snap.images) ||
      thumbnailIndex !== snap.thumbnailIndex;
    setHasChanges(hasChangesNow);
  }, [watchedValues, categories, offers, images, thumbnailIndex]);

  useEffect(() => {
    if (hotel) {
      const allImages = hotel.images || (hotel.image ? [hotel.image] : []);
      initialSnapshot.current = {
        name: hotel.name, description: hotel.description || '', location: hotel.location,
        categories: hotel.categories || [hotel.category].filter(Boolean) as string[],
        offers: hotel.offers || [], images: allImages, thumbnailIndex: 0,
      };
      setCategories(initialSnapshot.current.categories);
      setOffers(initialSnapshot.current.offers);
      setImages(initialSnapshot.current.images);
      setThumbnailIndex(0); setHasChanges(false);
      reset({ name: hotel.name, description: hotel.description || '', location: hotel.location });
    } else {
      initialSnapshot.current = null;
      setCategories([]); setOffers([]); setImages([]); setThumbnailIndex(0); setHasChanges(false);
      reset({ name: '', description: '', location: '' });
    }
  }, [hotel, reset]);

  const handleClose = () => {
    if (hasChanges) { setShowConfirmBar(true); } else { onClose(); }
  };

  const confirmClose = () => { setShowConfirmBar(false); setHasChanges(false); onClose(); };

  const handleSaveAndExit = async () => {
    await handleSubmit(onSubmit)();
    setShowConfirmBar(false); onClose();
  };

  const onSubmit = async (data: HotelInfoFormData) => {
    const thumbnail = images[thumbnailIndex] || images[0] || '';
    const orderedImages = [thumbnail, ...images.filter((_, i) => i !== thumbnailIndex)];
    await onSave({ ...data, categories, image: thumbnail, images: orderedImages, offers });
    setHasChanges(false);
  };

  const handleAddImage = (image: string) => {
    if (image && !images.includes(image)) {
      setImages([...images, image]);
      setHasChanges(true);
    }
  };

  const handleRemoveImage = (image: string) => {
    const idx = images.indexOf(image);
    if (idx === -1) return;
    const updated = images.filter((i) => i !== image);
    setImages(updated);
    if (thumbnailIndex >= updated.length) setThumbnailIndex(Math.max(0, updated.length - 1));
    else if (idx < thumbnailIndex) setThumbnailIndex(thumbnailIndex - 1);
    else if (idx === thumbnailIndex && thumbnailIndex > 0) setThumbnailIndex(0);
    setHasChanges(true);
  };

  const handleSetThumbnail = (index: number) => {
    setThumbnailIndex(index);
    setHasChanges(true);
  };

  const handleOffersChange = (newOffers: Offer[]) => {
    setOffers(newOffers);
    setHasChanges(true);
  };

  const currentTabIndex = TABS.findIndex(t => t.id === activeTab);
  const progress = ((currentTabIndex + 1) / TABS.length) * 100;
  const isTabValid = (tabId: string) => tabId === 'info' ? isValid : true;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) handleClose(); }}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0 gap-0">
        <div className="px-8 pt-6 pb-4 border-b border-gray-100">
          <DialogTitle className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <div>
              <div>{hotel ? 'Editar Hotel' : 'Novo Hotel'}</div>
            </div>
            {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground ml-3" />}
          </DialogTitle>
          <DialogDescription className="mt-1 ml-[52px]">
            {hotel ? 'Gerencie todas as informações do hotel' : 'Preencha as informações para criar um novo hotel'}
          </DialogDescription>

          <div className="space-y-3 mt-4">
            <div className="flex justify-between text-xs text-gray-400">
              <span>{activeTab === 'info' ? 'Preencha as informações' : `Etapa ${currentTabIndex + 1} de ${TABS.length}`}</span>
              <span className="font-medium text-primary">{Math.round(progress)}%</span>
            </div>
            <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-primary/80 rounded-full transition-all duration-500 ease-out" style={{ width: `${progress}%` }} />
            </div>
            <div className="flex gap-1">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const tabValid = isTabValid(tab.id);
                const isActive = activeTab === tab.id;
                return (
                  <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 flex-1 justify-center",
                      isActive ? "bg-primary text-white shadow-sm shadow-primary/25"
                        : tabValid ? "text-emerald-600 bg-emerald-50 hover:bg-emerald-100"
                          : "text-gray-400 hover:text-gray-600 hover:bg-gray-50"
                    )}>
                    {tabValid && !isActive ? <CheckCircle2 className="h-3 w-3" /> : <Icon className="h-3.5 w-3.5" />}
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <form id="hotel-form" onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto scrollbar-thin min-h-0">
          <div className="px-8 py-6">
            {activeTab === 'info' && (
              <HotelInfoTab
                register={register}
                errors={errors}
                loading={loading}
                hotel={hotel}
                categories={categories}
                onCategoriesChange={setCategories}
                onChange={() => setHasChanges(true)}
              />
            )}

            {activeTab === 'services' && (
              <HotelServicesTab hotelId={hotel?.id || 0} />
            )}

            {activeTab === 'photos' && (
              <HotelPhotosTab
                images={images}
                thumbnailIndex={thumbnailIndex}
                onAddImage={handleAddImage}
                onRemoveImage={handleRemoveImage}
                onSetThumbnail={handleSetThumbnail}
              />
            )}

            {activeTab === 'offers' && (
              <HotelOffersTab
                offers={offers}
                onOffersChange={handleOffersChange}
                hotelId={hotel?.id || 0}
              />
            )}

            {activeTab === 'rooms' && (
              <HotelRoomsTab hotelId={hotel?.id || 0} />
            )}
          </div>
        </form>

        {showConfirmBar ? (
          <div className="px-8 py-4 border-t border-amber-200 bg-amber-50">
            <div className="flex items-center gap-3 mb-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0" />
              <div>
                <p className="text-sm font-semibold text-amber-800">Alterações não salvas</p>
                <p className="text-xs text-amber-600">O que deseja fazer?</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={handleSaveAndExit} disabled={loading} className="h-10 flex-1 gap-2 border-amber-300 text-amber-700 hover:bg-amber-100">
                <Save className="h-4 w-4" />Salvar e Sair
              </Button>
              <Button variant="destructive" onClick={confirmClose} disabled={loading} className="h-10 flex-1">
                Descartar
              </Button>
            </div>
          </div>
        ) : (
          <DialogFooter className="px-8 py-4 border-t border-gray-100">
            <Button variant="outline" onClick={handleClose} disabled={loading} className="h-11 px-6">Cancelar</Button>
            <Button form="hotel-form" type="submit" disabled={loading || !isValid} className="h-11 px-6 gap-2">
              {loading ? (<><Loader2 className="h-4 w-4 animate-spin" />Salvando...</>) : (<><Save className="h-4 w-4" />{hotel ? 'Atualizar Hotel' : 'Criar Hotel'}</>)}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}