import { View, Text, ActivityIndicator, ActivityIndicatorProps, ViewStyle, TextStyle } from 'react-native';
import { colors } from '@theme';

interface LoadingProps extends ActivityIndicatorProps {
  message?: string;
  fullScreen?: boolean;
  size?: 'small' | 'large';
  color?: string;
  containerStyle?: ViewStyle;
  messageStyle?: TextStyle;
}

export function Loading({
  message = 'A carregar...',
  fullScreen = false,
  size = 'large',
  color = colors.primary,
  containerStyle,
  messageStyle,
  ...props
}: LoadingProps) {
  const containerClasses = fullScreen
    ? 'flex-1 justify-center items-center bg-white'
    : 'p-10 items-center';

  return (
    <View className={containerClasses} style={containerStyle}>
      <ActivityIndicator size={size} color={color} {...props} />
      {message && (
        <Text
          className={`mt-4 text-base text-gray-500 ${fullScreen ? 'text-base' : 'text-sm'}`}
          style={messageStyle}
        >
          {message}
        </Text>
      )}
    </View>
  );
}

// Simplified loading with just text (for inline loading states)
interface LoadingTextProps {
  message?: string;
  containerStyle?: ViewStyle;
  textStyle?: TextStyle;
}

export function LoadingText({
  message = 'A carregar...',
  containerStyle,
  textStyle
}: LoadingTextProps) {
  return (
    <View className="p-10 items-center" style={containerStyle}>
      <Text className="text-sm text-gray-500" style={textStyle}>
        {message}
      </Text>
    </View>
  );
}
