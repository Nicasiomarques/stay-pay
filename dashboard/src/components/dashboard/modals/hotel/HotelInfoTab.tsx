import type { UseFormRegister, FieldErrors } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { AlertCircle, Building2, MapPin, Star, Tag } from 'lucide-react';
import type { Hotel } from '@/types/api';
import { cn } from '@/lib/utils';
import { CATEGORY_OPTIONS, type HotelInfoFormData } from './constants';

interface HotelInfoTabProps {
  register: UseFormRegister<HotelInfoFormData>;
  errors: FieldErrors<HotelInfoFormData>;
  loading?: boolean;
  hotel?: Hotel;
  categories: string[];
  onCategoriesChange: (categories: string[]) => void;
  onChange: () => void;
}

export function HotelInfoTab({ register, errors, loading, hotel, categories, onCategoriesChange, onChange }: HotelInfoTabProps) {
  return (
    <div className="space-y-6">
      {hotel && (hotel.averageRating || hotel.rating) && (
        <div className="rounded-xl bg-gradient-to-r from-amber-50 to-amber-100/50 border border-amber-200/50 p-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Star className="h-6 w-6 text-amber-500 fill-amber-500" />
              <span className="text-2xl font-bold text-amber-900">{(hotel.averageRating || hotel.rating || 0).toFixed(1)}</span>
              <span className="text-sm text-amber-600">/ 5.0</span>
            </div>
            <div className="text-sm text-amber-700">Baseado em {hotel.reviews || 0} avaliações</div>
          </div>
          <p className="text-xs text-amber-600 mt-2">A classificação é calculada automaticamente a partir das avaliações dos clientes</p>
        </div>
      )}
      <div className="rounded-xl border border-gray-100 bg-gradient-to-br from-white to-gray-50/50 p-5 space-y-5">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700"><Building2 className="h-4 w-4 text-primary" />Dados Básicos</div>
        <div className="form-field">
          <Label htmlFor="name" className="form-label">Nome do Hotel *</Label>
          <div className="relative">
            <Input id="name" {...register('name')} disabled={loading} placeholder="Ex: Hotel Praia Azul" className={cn("h-11", errors.name && 'border-red-300 focus:border-red-500 focus:ring-red-500/20')} />
            {errors.name && <AlertCircle className="absolute right-3 top-3.5 h-4 w-4 text-red-500" />}
          </div>
          {errors.name && <p className="form-error mt-1"><AlertCircle className="h-3 w-3" />{errors.name.message}</p>}
        </div>
        <div className="form-field">
          <Label htmlFor="description" className="form-label">Descrição *</Label>
          <div className="relative">
            <Textarea id="description" {...register('description')} disabled={loading} placeholder="Descreva o hotel com detalhes..." className={cn("min-h-[120px] resize-none", errors.description && 'border-red-300 focus:border-red-500 focus:ring-red-500/20')} />
            {errors.description && <AlertCircle className="absolute right-3 top-3 h-4 w-4 text-red-500" />}
          </div>
          {errors.description && <p className="form-error mt-1"><AlertCircle className="h-3 w-3" />{errors.description.message}</p>}
          <p className="form-hint">Mínimo 10 caracteres</p>
        </div>
        <div className="form-field">
          <Label htmlFor="location" className="form-label flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />Localização *</Label>
          <div className="relative">
            <Input id="location" {...register('location')} disabled={loading} placeholder="Ex: Luanda, Angola" className={cn("h-11", errors.location && 'border-red-300 focus:border-red-500 focus:ring-red-500/20')} />
            {errors.location && <AlertCircle className="absolute right-3 top-3.5 h-4 w-4 text-red-500" />}
          </div>
          {errors.location && <p className="form-error mt-1"><AlertCircle className="h-3 w-3" />{errors.location.message}</p>}
        </div>
      </div>
      <div className="rounded-xl border border-gray-100 bg-gradient-to-br from-white to-gray-50/50 p-5 space-y-4">
        <div className="flex items-center gap-2 text-sm font-medium text-gray-700"><Tag className="h-4 w-4 text-violet-500" />Categorias do Hotel</div>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_OPTIONS.map((cat) => {
            const isSelected = categories.includes(cat.id);
            return (
              <button key={cat.id} type="button" onClick={() => { onCategoriesChange(isSelected ? categories.filter(c => c !== cat.id) : [...categories, cat.id]); onChange(); }}
                className={cn("flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all duration-200",
                  isSelected ? "bg-primary text-white border-primary shadow-sm shadow-primary/25" : "bg-white border-gray-200 text-gray-600 hover:border-primary/30 hover:text-primary hover:bg-primary/5")}>
                <cat.icon className="h-4 w-4" /><span>{cat.label}</span>
              </button>
            );
          })}
        </div>
        {categories.length === 0 && <p className="form-hint">Selecione pelo menos uma categoria</p>}
      </div>
    </div>
  );
}