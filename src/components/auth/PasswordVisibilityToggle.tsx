/**
 * PasswordVisibilityToggle
 * Eye / eye-off button for an Input's rightIcon slot (44pt touch target).
 */

import { TouchableOpacity } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';

interface PasswordVisibilityToggleProps {
  visible: boolean;
  onToggle: () => void;
}

export function PasswordVisibilityToggle({ visible, onToggle }: PasswordVisibilityToggleProps) {
  return (
    <TouchableOpacity
      onPress={onToggle}
      className="w-11 h-11 items-center justify-center -mr-3"
      accessibilityRole="button"
      accessibilityLabel={visible ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'}
    >
      {visible ? (
        <EyeOff size={20} color="#A3A3A3" strokeWidth={2} />
      ) : (
        <Eye size={20} color="#A3A3A3" strokeWidth={2} />
      )}
    </TouchableOpacity>
  );
}
