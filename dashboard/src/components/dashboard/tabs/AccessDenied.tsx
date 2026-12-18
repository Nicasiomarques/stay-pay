import { Card, CardContent } from '@/components/ui/card';

export function AccessDenied() {
  return (
    <Card>
      <CardContent className="pt-6">
        <p className="text-sm text-red-500">Acesso negado. Você não tem permissão para acessar esta página.</p>
      </CardContent>
    </Card>
  );
}