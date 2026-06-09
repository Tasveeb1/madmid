import { useEffect } from 'react';
import { Text, View } from 'react-native';
import { getData } from '../storage/storage';

export default function SplashScreen({ navigation }) {

  useEffect(() => {
    setTimeout(async () => {
      const user = await getData('user');

      if (user) {
        navigation.replace('Main');
      } else {
        navigation.replace('Auth');
      }
    }, 2000);
  }, []);

  return (
    <View>
      <Text>Student Portal App</Text>
    </View>
  );
}