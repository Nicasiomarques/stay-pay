import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, X, Loader2, Sparkles, Package } from 'lucide-react';
import { useProductServices, useCreateProductService, useDeleteProductService } from '@/hooks/useProductServices';
import { ConfirmDialog } from '@/components/dashboard/common/ConfirmDialog';
import { toast } from '@/components/ui/toaster';
import { getErrorMessage } from '@/lib/api';
import type { ProductService } from '@/types/api';
import { SERVICE_NAME_OPTIONS, SERVICE_ICONS, getServiceIcon } from './constants';

interface HotelServicesTabProps {
  hotelId: number;
}

export function HotelServicesTab({ hotelId }: HotelServicesTabProps) {
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceImageUrl, setNewServiceImageUrl] = useState('');
  const [toDelete, setToDelete] = useState<ProductService | null>(null);

  const { data: productServices = [], isLoading: servicesLoading } = useProductServices(hotelId);
  const createProductService = useCreateProductService(hotelId);
  const deleteProductService = useDeleteProductService(hotelId);

  const handleCreate = useCallback(async (name: string, imageUrl?: string) => {
    try {
      await createProductService.mutateAsync({ name, imageUrl });
      if (name === newServiceName.trim()) {
        setNewServiceName('');
        setNewServiceImageUrl('');
      }
      toast.success(`Serviço ${name} adicionado.`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  }, [createProductService, newServiceName]);

  const askDelete = (service: ProductService) => {
    deleteProductService.reset();
    setToDelete(service);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteProductService.mutateAsync(toDelete.id);
      toast.success(`Serviço ${toDelete.name} removido.`);
      setToDelete(null);
    } catch {
      // error is shown inside the confirm dialog
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-gray-100 bg-gradient-to-br from-white to-gray-50/50 p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700"><Plus className="h-4 w-4 text-emerald-500" />Adicionar Produto/Serviço</div>
        <div className="flex gap-3">
          <Input placeholder="Nome do serviço (ex: Wi-Fi Premium)" value={newServiceName} onChange={(e) => setNewServiceName(e.target.value)} className="flex-1 h-11" />
          <Button type="button" onClick={() => handleCreate(newServiceName.trim(), newServiceImageUrl.trim() || undefined)} disabled={!newServiceName.trim() || createProductService.isPending} className="h-11 gap-2"><Plus className="h-4 w-4" />Adicionar</Button>
        </div>
        <div className="flex gap-3">
          <Input placeholder="URL da imagem (opcional)" value={newServiceImageUrl} onChange={(e) => setNewServiceImageUrl(e.target.value)} className="flex-1 h-11" />
          {newServiceImageUrl && (
            <div className="flex-shrink-0 h-11 w-11 rounded-xl overflow-hidden border border-gray-200">
              <img src={newServiceImageUrl} alt="Preview" className="h-full w-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/100?text=Erro'; }} />
            </div>
          )}
        </div>
      </div>
      <div className="rounded-xl border border-gray-100 bg-gradient-to-br from-white to-gray-50/50 p-5">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3"><Sparkles className="h-4 w-4 text-amber-500" />Serviços Rápidos</div>
        <div className="flex flex-wrap gap-2">
          {SERVICE_NAME_OPTIONS.filter((name) => !productServices.some(ps => ps.name === name)).map((serviceName) => {
            const IconComponent = SERVICE_ICONS[serviceName] || Package;
            return (
              <button key={serviceName} type="button" onClick={() => handleCreate(serviceName)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-50 text-gray-700 text-sm font-medium hover:bg-primary/5 hover:text-primary border border-gray-100 hover:border-primary/30 transition-all duration-200">
                <IconComponent className="h-4 w-4" /><span>{serviceName}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="rounded-xl border border-gray-100 bg-gradient-to-br from-white to-gray-50/50 p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700"><Package className="h-4 w-4 text-blue-500" />Serviços Adicionados</div>
          {productServices.length > 0 && <span className="badge-info">{productServices.length}</span>}
        </div>
        {servicesLoading ? (
          <div className="flex items-center justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-gray-300" /></div>
        ) : productServices.length > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            {productServices.map((service) => {
              const IconComponent = getServiceIcon(service);
              return (
                <div key={service.id} className="flex items-center gap-3 p-3 rounded-xl bg-white border border-gray-100 hover:shadow-sm transition-shadow group">
                  {service.imageUrl ? (
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl overflow-hidden border border-gray-100 flex-shrink-0">
                      <img src={service.imageUrl} alt={service.name} className="h-full w-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/100?text=Erro'; }} />
                    </div>
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 flex-shrink-0"><IconComponent className="h-5 w-5 text-primary" /></div>
                  )}
                  <span className="flex-1 font-medium text-sm truncate">{service.name}</span>
                  <button type="button" onClick={() => askDelete(service)}
                    className="text-gray-500 hover:text-red-600 rounded-lg p-1.5 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100 focus:opacity-100 group-focus-within:opacity-100" aria-label={`Remover serviço ${service.name}`}><X className="h-4 w-4" aria-hidden="true" /></button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="empty-state"><Package className="empty-state-icon" /><p className="empty-state-text">Nenhum serviço adicionado. Use as opções acima para adicionar.</p></div>
        )}
      </div>
      <ConfirmDialog
        open={toDelete !== null}
        title="Remover serviço?"
        description={toDelete ? `O serviço ${toDelete.name} deixa de estar disponível para este hotel.` : ''}
        confirmLabel="Remover"
        destructive
        loading={deleteProductService.isPending}
        error={deleteProductService.error ? getErrorMessage(deleteProductService.error) : null}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}