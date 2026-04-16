import { Alert } from 'react-native';

export const navigateSafely = (navigation: any, parentScreen: string, nestedScreen?: string, params?: object) => {
  try {
    console.log('Navigation request:', { parentScreen, nestedScreen, params });

    if (nestedScreen) {
      navigation.navigate(parentScreen, {
        screen: nestedScreen,
        params,
      });
      return;
    }

    navigation.navigate(parentScreen, params);
  } catch (error) {
    console.log('Navigation error:', error);
    Alert.alert('Navigation Error', `Could not open ${nestedScreen || parentScreen}.`);
  }
};
