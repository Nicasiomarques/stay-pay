import { Card, CardContent } from '@/components/ui/card';

export function SettingsTab() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Configurações</h1>
        <p className="text-gray-500 mt-1">Configurações da plataforma</p>
      </div>
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-gray-500">Funcionalidade em desenvolvimento.</p>
        </CardContent>
      </Card>
    </div>
  );
}