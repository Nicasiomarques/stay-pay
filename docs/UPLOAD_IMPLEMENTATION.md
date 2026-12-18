# Integração de Upload de Arquivos - StayGo

Esta documentação descreve a implementação da integração de upload de arquivos no mobile React Native do StayGo.

## 📁 Arquivos Criados/Modificados

### Novos Arquivos

1. **`src/repositories/UploadGateway.ts`** - Gateway para upload de arquivos
2. **`src/hooks/queries/useUpload.ts`** - Hooks React Query para upload
3. **`src/components/ui/ImagePicker.tsx`** - Componente de seleção de imagens
4. **`src/utils/file.ts`** - Utilitários para manipulação de arquivos
5. **`src/types/dto/upload.dto.ts`** - Tipos TypeScript para upload

### Arquivos Modificados

1. **`src/repositories/ProfileGateway.ts`** - Atualizado para usar FormData
2. **`src/repositories/index.ts`** - Adicionado export do UploadGateway
3. **`src/hooks/queries/useProfile.ts`** - Atualizado hook useUploadAvatar
4. **`src/hooks/queries/index.ts`** - Adicionado export do useUpload
5. **`src/config/dependencies.ts`** - Adicionado UploadGateway no container
6. **`src/types/dto/index.ts`** - Adicionado export do upload.dto
7. **`src/components/ui/index.ts`** - Adicionado export do ImagePicker
8. **`src/utils/index.ts`** - Adicionado export do file.ts
9. **`app/(tabs)/profile.tsx`** - Atualizado para usar ImagePicker

## 📦 Dependências

### Instalação

```bash
# Instalar expo-image-picker (já disponível no Expo SDK 54)
npx expo install expo-image-picker

# Instalar expo-image-manipulator para compressão
npx expo install expo-image-manipulator
```

### Dependências Já Existentes

- `expo-image-picker` - Seleção de imagens da galeria/câmera
- `expo-image-manipulator` - Compressão e manipulação de imagens
- `lucide-react-native` - Ícones
- `react-native-animatable` - Animações

## 🚀 Uso

### Upload Genérico de Arquivo

```typescript
import { useUploadFile } from '@/hooks/queries';

function MyComponent() {
  const uploadMutation = useUploadFile();

  const handleUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('file', {
      uri: file.uri,
      type: file.type,
      name: file.name,
    } as any);

    uploadMutation.mutate(
      { file: formData, folder: 'documents' },
      {
        onSuccess: (data) => {
          console.log('Upload realizado:', data.url);
        },
        onError: (error) => {
          console.error('Erro no upload:', error);
        },
      }
    );
  };
}
```

### Upload de Avatar

```typescript
import { useUploadAvatar } from '@/hooks/queries';
import { createFormDataFromFileInfo } from '@/utils/file';

function ProfileScreen() {
  const uploadAvatarMutation = useUploadAvatar();

  const handleAvatarUpload = async (fileInfo: FileInfo) => {
    const formData = createFormDataFromFileInfo(fileInfo);
    
    uploadAvatarMutation.mutate(formData, {
      onSuccess: (data) => {
        console.log('Avatar atualizado:', data.url);
      },
    });
  };
}
```

### Componente ImagePicker

```typescript
import { ImagePicker } from '@/components/ui';
import { FileInfo } from '@/utils/file';

function MyScreen() {
  const [image, setImage] = useState<string | null>(null);

  const handleImageSelected = (uri: string, file: FileInfo) => {
    setImage(uri);
    // Processar arquivo...
  };

  return (
    <ImagePicker
      onImageSelected={handleImageSelected}
      currentImage={image}
      placeholder="Selecionar imagem"
      allowCamera={true}
      allowGallery={true}
      allowRemove={true}
      size={120}
      compress={true}
      maxWidth={800}
      quality={0.8}
    />
  );
}
```

### Compressão de Imagem

```typescript
import { compressImage } from '@/utils/file';

const compressedUri = await compressImage(originalUri, {
  width: 800,
  height: 800,
  quality: 0.8,
  format: 'jpeg',
});
```

### Cancelamento de Upload

```typescript
import { createUploadAbortController } from '@/hooks/queries';

function MyComponent() {
  const abortController = createUploadAbortController();
  const uploadMutation = useUploadFile();

  const handleUpload = (file: FormData) => {
    uploadMutation.mutate({
      file,
      signal: abortController.signal,
    });
  };

  const handleCancel = () => {
    abortController.abort();
  };
}
```

## 🔧 Funcionalidades

### ImagePicker Component

- ✅ Seleção da galeria
- ✅ Captura de foto (câmera)
- ✅ Preview da imagem
- ✅ Compressão automática
- ✅ Botão para remover imagem
- ✅ Modal com animações
- ✅ Suporte a permissões
- ✅ Loading states
- ✅ Haptic feedback

### Utilitários de Arquivo

- `uriToFile()` - Converte URI para objeto FileInfo
- `compressImage()` - Comprime imagem antes do upload
- `generateUniqueFilename()` - Gera nome de arquivo único
- `isValidFileSize()` - Valida tamanho do arquivo
- `isValidImageType()` - Valida tipo de imagem
- `formatFileSize()` - Formata tamanho para exibição
- `createFormDataFromFileInfo()` - Cria FormData a partir de FileInfo

### Hooks

- `useUploadFile()` - Upload genérico de arquivos
- `useUploadAvatarMutation()` - Upload específico de avatar
- `createUploadAbortController()` - Cria AbortController para cancelamento

### Gateway

- `UploadGateway.uploadFile()` - Upload genérico
- `UploadGateway.uploadAvatar()` - Upload de avatar
- Suporte a progress callback (preparado para futura implementação)
- Suporte a AbortController para cancelamento

## 🎯 Endpoints da API

### Upload Genérico
```
POST /api/v1/upload
Content-Type: multipart/form-data

Body:
- file: File (obrigatório)
- folder: string (opcional)

Response:
{
  url: string;
  filename: string;
  size?: number;
  mimetype?: string;
}
```

### Upload de Avatar
```
POST /api/v1/users/profile/avatar
Content-Type: multipart/form-data

Body:
- avatar: File (obrigatório)

Response:
{
  url: string;
  filename: string;
}
```

## ⚙️ Configurações

### Timeouts

- Upload genérico: 120 segundos
- Upload de avatar: 60 segundos

### Limites de Tamanho

- Padrão: 10 MB
- Configurável via parâmetro `maxSizeMB`

### Tipos de Imagem Suportados

- `image/jpeg`
- `image/png`
- `image/jpg`
- `image/webp`

## 📝 Notas Importantes

1. **Content-Type**: Não definir manualmente o header `Content-Type` ao usar `FormData`. O fetch define automaticamente com o boundary correto.

2. **Compressão**: A compressão é realizada antes do upload para economizar banda e melhorar performance.

3. **Permissões**: O ImagePicker solicita automaticamente permissões para galeria e câmera.

4. **Optimistic Update**: A tela de Profile implementa atualização otimista, mostrando a imagem local imediatamente.

5. **Cancelamento**: Use `AbortController` para permitir cancelamento de uploads em andamento.

6. **Haptic Feedback**: Feedback tátil é fornecido em ações importantes (seleção, upload, erro).

7. **Toast Notifications**: Mensagens em português informam sucesso/erro ao usuário.

## 🔍 Exemplo Completo na Tela de Profile

```typescript
// app/(tabs)/profile.tsx
import { ImagePicker } from '@/components/ui';
import { FileInfo, createFormDataFromFileInfo } from '@/utils/file';
import { useUserProfile, useUploadAvatar } from '@/hooks/queries';

export default function ProfileScreen() {
  const { data: profile } = useUserProfile();
  const uploadAvatarMutation = useUploadAvatar();
  const [previewAvatar, setPreviewAvatar] = useState<string | null>(null);

  const handleImageSelected = (uri: string, file: FileInfo) => {
    // Preview imediato (optimistic update)
    setPreviewAvatar(uri);
    
    const formData = createFormDataFromFileInfo(file);
    uploadAvatarMutation.mutate(formData, {
      onError: () => setPreviewAvatar(null),
    });
  };

  return (
    <View>
      <ImagePicker
        onImageSelected={handleImageSelected}
        currentImage={previewAvatar || profile?.avatar}
        placeholder="Selecionar foto"
        isLoading={uploadAvatarMutation.isPending}
        size={100}
      />
    </View>
  );
}
```

## 🧪 Testes

Para testar a funcionalidade:

1. Execute o app com `pnpm start`
2. Navegue para a tela de Perfil
3. Toque no avatar para abrir o ImagePicker
4. Selecione uma imagem da galeria ou tire uma foto
5. Verifique o preview e o upload automático
6. Teste a remoção da imagem

## 🐛 Troubleshooting

### Erro: "Permissão negada"
- Verifique se as permissões foram concedidas nas configurações do dispositivo
- O app solicita permissões automaticamente

### Erro: "Falha ao comprimir imagem"
- Verifique se o `expo-image-manipulator` está instalado
- Verifique se a URI da imagem é válida

### Erro: "Erro ao enviar arquivo"
- Verifique a conexão com o backend
- Verifique se o arquivo não excede o limite de tamanho
- Verifique os logs do console para mais detalhes

## 📚 Referências

- [Expo Image Picker](https://docs.expo.dev/versions/latest/sdk/imagepicker/)
- [Expo Image Manipulator](https://docs.expo.dev/versions/latest/sdk/imagemanipulator/)
- [React Query Mutations](https://tanstack.com/query/latest/docs/react/guides/mutations)
