import { Card, CardContent } from '@/components/ui/card';

export function AdminsTab() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Administradores</h1>
        <p className="text-gray-500 mt-1">Gerencie os administradores dos hotéis</p>
      </div>
      <Card>
        <CardContent className="pt-6">
          <p className="text-sm text-gray-500">Funcionalidade em desenvolvimento.</p>
        </CardContent>
      </Card>
    </div>
  );
}