import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SearchInput } from '@/components/ui/search-input';
import {
  Plus, Pencil, Trash2, Tag, DollarSign, Percent,
  Calendar, ArrowLeft, Save, CheckCircle2, Gift, Sparkles,
} from 'lucide-react';
import { useProductServices } from '@/hooks/useProductServices';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { getServiceIcon, DISCOUNT_TYPES, discountAmount, type DiscountType } from './constants';
import type { Offer } from '@/types/api';

interface HotelOffersTabProps {
  offers: Offer[];
  onOffersChange: (offers: Offer[]) => void;
  hotelId: number;
}

export function HotelOffersTab({ offers, onOffersChange, hotelId }: HotelOffersTabProps) {
  const [isOfferFormOpen, setIsOfferFormOpen] = useState(false);
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);
  const [offerTitle, setOfferTitle] = useState('');
  const [offerDescription, setOfferDescription] = useState('');
  const [offerOriginalPrice, setOfferOriginalPrice] = useState(0);
  const [offerDiscountType, setOfferDiscountType] = useState<DiscountType>('PERCENTAGE');
  /** Percentage (0-100) for PERCENTAGE, AOA amount for FIXED — exactly what the backend stores. */
  const [offerDiscountValue, setOfferDiscountValue] = useState(0);
  const [offerSelectedServices, setOfferSelectedServices] = useState<string[]>([]);
  const [offerStartDate, setOfferStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [offerEndDate, setOfferEndDate] = useState(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  const [offerServiceSearch, setOfferServiceSearch] = useState('');

  const { data: productServices = [] } = useProductServices(hotelId);

  const offerSavings = discountAmount(offerOriginalPrice, offerDiscountType, offerDiscountValue);
  const offerFinalPrice = offerOriginalPrice - offerSavings;
  const discountInvalid = offerDiscountValue < 0
    || (offerDiscountType === 'PERCENTAGE' && offerDiscountValue > 100)
    || (offerDiscountType === 'FIXED' && offerDiscountValue > offerOriginalPrice);

  const openOfferForm = (offer: Offer | null) => {
    setEditingOffer(offer);
    setIsOfferFormOpen(true);
    if (offer) {
      setOfferTitle(offer.title);
      setOfferDescription(offer.description || '');
      setOfferOriginalPrice(offer.originalPrice);
      const type = offer.discountType ?? 'PERCENTAGE';
      setOfferDiscountType(type);
      setOfferDiscountValue(Number(type === 'PERCENTAGE' ? offer.discountPercent ?? offer.discountValue : offer.discountValue) || 0);
      setOfferSelectedServices(offer.services?.map(s => typeof s === 'string' ? s : s.name) || []);
      setOfferStartDate(offer.startDate);
      setOfferEndDate(offer.endDate);
    } else {
      setOfferTitle(''); setOfferDescription('');
      setOfferOriginalPrice(0); setOfferDiscountType('PERCENTAGE'); setOfferDiscountValue(0);
      setOfferSelectedServices([]); setOfferServiceSearch('');
      setOfferStartDate(new Date().toISOString().split('T')[0]);
      setOfferEndDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    }
  };

  const closeOfferForm = () => { setIsOfferFormOpen(false); setEditingOffer(null); };

  const saveOffer = () => {
    if (!offerTitle || offerOriginalPrice <= 0 || discountInvalid) return;
    const offerData: Offer = {
      id: editingOffer?.id || Date.now(), title: offerTitle, description: offerDescription,
      originalPrice: offerOriginalPrice, discountType: offerDiscountType, discountValue: offerDiscountValue,
      // Display-only (the server recomputes both): % for PERCENTAGE offers, 0 for FIXED, as the API returns.
      discountPercent: offerDiscountType === 'PERCENTAGE' ? offerDiscountValue : 0,
      finalPrice: Math.round(offerFinalPrice), startDate: offerStartDate, endDate: offerEndDate,
      isActive: true, services: offerSelectedServices.map(name => ({ name, price: 0 })),
    };
    if (editingOffer) { onOffersChange(offers.map(o => o.id === editingOffer.id ? offerData : o)); }
    else { onOffersChange([...offers, offerData]); }
    closeOfferForm();
  };

  const toggleOfferService = (serviceName: string) => {
    if (offerSelectedServices.includes(serviceName)) {
      setOfferSelectedServices(offerSelectedServices.filter(s => s !== serviceName));
    } else { setOfferSelectedServices([...offerSelectedServices, serviceName]); }
  };

  return (
    <div className="space-y-6">
      {isOfferFormOpen ? (
        <div className="space-y-6" style={{ animation: 'fadeIn 0.2s ease-out' }}>
          <div className="flex items-center gap-3">
            <button type="button" onClick={closeOfferForm} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors">
              <ArrowLeft className="h-4 w-4" />Voltar à lista
            </button>
          </div>
          <div className="rounded-xl border border-gray-100 bg-gradient-to-br from-white to-gray-50/50 p-5 space-y-5">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <Tag className="h-4 w-4 text-rose-500" />{editingOffer ? 'Editar Pacote' : 'Novo Pacote'}
            </div>
            <div className="form-field">
              <Label className="form-label">Nome do Pacote *</Label>
              <Input value={offerTitle} onChange={(e) => setOfferTitle(e.target.value)} placeholder="Ex: Pacote Lua de Mel Premium" className="h-11" />
            </div>
            <div className="form-field">
              <Label className="form-label">Descrição</Label>
              <textarea value={offerDescription} onChange={(e) => setOfferDescription(e.target.value)}
                className="flex min-h-[80px] w-full rounded-xl border border-gray-200 bg-gray-50/50 px-4 py-3 text-sm ring-offset-background placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary transition-all resize-none"
                placeholder="Descreva o que está incluído no pacote..." />
            </div>
            <div className="rounded-lg border border-gray-100 bg-gradient-to-br from-gray-50 to-white p-4 space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700"><DollarSign className="h-4 w-4 text-emerald-500" />Configuração de Preço</div>
              <div className="grid grid-cols-2 gap-4">
                <div className="form-field">
                  <Label className="form-label">Preço Original (AOA) *</Label>
                  <Input type="number" value={offerOriginalPrice} onChange={(e) => setOfferOriginalPrice(Number(e.target.value))} placeholder="0" className="h-11" />
                </div>
                <div className="form-field">
                  <Label htmlFor="offer-discount" className="form-label flex items-center gap-1">
                    {offerDiscountType === 'PERCENTAGE' ? <Percent className="h-3 w-3" /> : <DollarSign className="h-3 w-3" />}
                    {offerDiscountType === 'PERCENTAGE' ? 'Desconto (%)' : 'Desconto (AOA)'}
                  </Label>
                  <Input id="offer-discount" type="number" min="0" max={offerDiscountType === 'PERCENTAGE' ? 100 : offerOriginalPrice || undefined}
                    value={offerDiscountValue} onChange={(e) => setOfferDiscountValue(Number(e.target.value))} placeholder="0" className="h-11"
                    aria-invalid={discountInvalid} />
                </div>
              </div>
              <div role="radiogroup" aria-label="Tipo de desconto" className="flex gap-2">
                {DISCOUNT_TYPES.map(({ value, label }) => (
                  <button key={value} type="button" role="radio" aria-checked={offerDiscountType === value}
                    onClick={() => { setOfferDiscountType(value); setOfferDiscountValue(0); }}
                    className={cn('flex-1 h-9 rounded-lg border text-sm font-medium transition-colors',
                      offerDiscountType === value ? 'border-primary bg-primary/5 text-primary' : 'border-gray-200 text-gray-600 hover:border-primary/30')}>
                    {label}
                  </button>
                ))}
              </div>
              {discountInvalid && (
                <p className="text-xs text-red-600" role="alert">
                  {offerDiscountType === 'PERCENTAGE' ? 'A percentagem deve estar entre 0 e 100.' : 'O desconto não pode exceder o preço original.'}
                </p>
              )}
              {offerOriginalPrice > 0 && offerDiscountValue > 0 && !discountInvalid && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-100 p-4">
                  <div className="flex items-center justify-between"><span className="text-sm font-medium text-emerald-700">Preço Final</span><span className="text-2xl font-bold text-emerald-800">{formatCurrency(offerFinalPrice)}</span></div>
                  <div className="flex items-center justify-between mt-1"><span className="text-xs text-emerald-600">Economia do cliente</span><span className="text-sm font-semibold text-emerald-700">{formatCurrency(offerSavings)}</span></div>
                </div>
              )}
            </div>
            <div className="rounded-lg border border-gray-100 bg-gradient-to-br from-gray-50 to-white p-4 space-y-4">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-700"><Calendar className="h-4 w-4 text-blue-500" />Período da Oferta</div>
              <div className="grid grid-cols-2 gap-4">
                <div className="form-field"><Label className="form-label">Início</Label><Input type="date" value={offerStartDate} onChange={(e) => setOfferStartDate(e.target.value)} className="h-11" /></div>
                <div className="form-field"><Label className="form-label">Término</Label><Input type="date" value={offerEndDate} onChange={(e) => setOfferEndDate(e.target.value)} className="h-11" /></div>
              </div>
            </div>
            {productServices.length > 0 && (
              <div className="rounded-lg border border-gray-100 bg-gradient-to-br from-gray-50 to-white p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-700"><Sparkles className="h-4 w-4 text-amber-500" />Serviços Incluídos</div>
                  {offerSelectedServices.length > 0 && <span className="badge-info">{offerSelectedServices.length} selecionado{offerSelectedServices.length > 1 ? 's' : ''}</span>}
                </div>
                <SearchInput value={offerServiceSearch} onChange={setOfferServiceSearch} placeholder="Pesquisar serviços..." />
                <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1 scrollbar-thin">
                  {productServices.filter((s) => s.name.toLowerCase().includes(offerServiceSearch.toLowerCase())).map((service) => {
                    const IconComponent = getServiceIcon(service);
                    const isSelected = offerSelectedServices.includes(service.name);
                    return (
                      <button key={service.id} type="button" onClick={() => toggleOfferService(service.name)}
                        className={cn("flex items-center gap-3 w-full p-3 rounded-xl border cursor-pointer transition-all duration-200",
                          isSelected ? "border-primary bg-primary/5 shadow-sm shadow-primary/5" : "border-gray-100 hover:border-primary/30 hover:bg-gray-50")}>
                        {service.imageUrl ? (
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg overflow-hidden border flex-shrink-0"><img src={service.imageUrl} alt={service.name} className="h-full w-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/100?text=Erro'; }} /></div>
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 flex-shrink-0"><IconComponent className="h-5 w-5 text-primary" /></div>
                        )}
                        <span className="flex-1 font-medium text-sm text-left">{service.name}</span>
                        <div className={cn("flex h-5 w-5 items-center justify-center rounded-md border-2 flex-shrink-0 transition-all", isSelected ? "bg-primary border-primary" : "border-gray-300")}>
                          {isSelected && <CheckCircle2 className="h-3 w-3 text-white" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={closeOfferForm} className="h-11 flex-1">Cancelar</Button>
            <Button type="button" onClick={saveOffer} disabled={!offerTitle || offerOriginalPrice <= 0 || discountInvalid} className="h-11 flex-1 gap-2">
              <Save className="h-4 w-4" />{editingOffer ? 'Atualizar Pacote' : 'Criar Pacote'}
            </Button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-100 bg-gradient-to-br from-white to-gray-50/50 p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700"><Gift className="h-4 w-4 text-rose-500" />Pacotes e Ofertas</div>
            <Button size="sm" onClick={() => openOfferForm(null)} className="gap-2 h-9"><Plus className="h-3.5 w-3.5" />Novo Pacote</Button>
          </div>
          {offers && offers.length > 0 ? (
            <div className="space-y-3">
              {offers.map((offer) => (
                <div key={offer.id} className="rounded-xl border border-gray-100 p-4 hover:shadow-sm transition-shadow group">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-gray-900 truncate">{offer.title}</h4>
                        {offer.isActive && <span className="badge-success">Ativo</span>}
                      </div>
                      {offer.description && <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{offer.description}</p>}
                      <div className="flex items-center gap-3 mt-3">
                        <span className="text-sm text-gray-400 line-through">{formatCurrency(offer.originalPrice)}</span>
                        <span className="text-lg font-bold text-primary">{formatCurrency(offer.finalPrice)}</span>
                        <span className="badge-danger">
                          {offer.discountType === 'FIXED' ? `-${formatCurrency(offer.discountValue)}` : `-${offer.discountPercent}%`}
                        </span>
                      </div>
                      {offer.services && offer.services.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-3">
                          {offer.services.map((service, idx) => (
                            <span key={idx} className="px-2 py-0.5 bg-gray-100 text-gray-600 text-xs rounded-md font-medium">{typeof service === 'string' ? service : service.name}</span>
                          ))}
                        </div>
                      )}
                      <div className="text-xs text-gray-400 mt-2">{new Date(offer.startDate).toLocaleDateString('pt-AO')} — {new Date(offer.endDate).toLocaleDateString('pt-AO')}</div>
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 group-focus-within:opacity-100 transition-opacity ml-3">
                      <button type="button" onClick={() => openOfferForm(offer)} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-primary transition-colors" aria-label={`Editar oferta ${offer.title}`}><Pencil className="h-4 w-4" aria-hidden="true" /></button>
                      <button type="button" onClick={() => onOffersChange(offers.filter(o => o.id !== offer.id))} className="p-2 rounded-lg hover:bg-red-50 text-gray-500 hover:text-red-600 transition-colors" aria-label={`Remover oferta ${offer.title}`}><Trash2 className="h-4 w-4" aria-hidden="true" /></button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state"><Gift className="empty-state-icon" /><p className="empty-state-text">Nenhum pacote ou oferta criado. Clique em &quot;Novo Pacote&quot; para começar.</p></div>
          )}
        </div>
      )}
    </div>
  );
}