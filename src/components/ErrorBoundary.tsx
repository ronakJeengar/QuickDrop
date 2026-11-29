import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { APP_STRINGS } from '../core/constants';
import { FOOD_APP_THEME, ThemePalette } from '../theme';
import { AppImage } from './AppImage';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  theme?: ThemePalette;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

/**
 * Top-level error boundary preventing unhandled render exceptions from crashing QuickDrop.
 */
export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Unexpected rendering error',
    };
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const theme = this.props.theme ?? FOOD_APP_THEME;

    return (
      <View
        testID="app-error-boundary"
        style={[styles.container, { backgroundColor: theme.screenBg }]}>
        <AppImage illustration="brandMarkOrange" size={76} />
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          Oops, {APP_STRINGS.brand.name} hit a snag
        </Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          {this.state.errorMessage}
        </Text>
        <Pressable
          testID="error-boundary-retry-btn"
          onPress={this.handleReset}
          style={[styles.retryBtn, { backgroundColor: theme.brandOrange }]}>
          <Text style={styles.retryText}>Reload Screen</Text>
        </Pressable>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 10,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    marginTop: 6,
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 8,
  },
  retryBtn: {
    paddingHorizontal: 22,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
});
