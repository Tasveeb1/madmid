import AsyncStorage from '@react-native-async-storage/async-storage';
import { useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function SignupScreen({ navigation }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const handleSignup = async () => {
    if (!username || !email || !phone || !password) {
      Alert.alert('Error', 'Fill all fields');
      return;
    }

    try {
      let users = [];
      const data = await AsyncStorage.getItem('users');
      if (data) users = JSON.parse(data);

      const exists = users.find(u => u.email === email);
      if (exists) {
        Alert.alert('Error', 'User already exists');
        return;
      }

      users.push({ username, email, phone, password });
      await AsyncStorage.setItem('users', JSON.stringify(users));

      Alert.alert('Success', 'Signup successful');

      navigation.replace('Login');

    } catch (error) {
      Alert.alert('Error', 'Signup failed');
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#1e3c72' }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.container}>

        <Text style={styles.heading}>Create Account</Text>

        <View style={styles.card}>

          <TextInput
            placeholder="Username"
            style={styles.input}
            value={username}
            onChangeText={setUsername}
          />

          <TextInput
            placeholder="Email"
            style={styles.input}
            value={email}
            onChangeText={setEmail}
          />

          <TextInput
            placeholder="Phone"
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
          />

          <TextInput
            placeholder="Password"
            secureTextEntry
            style={styles.input}
            value={password}
            onChangeText={setPassword}
          />

          <TouchableOpacity style={styles.button} onPress={handleSignup}>
            <Text style={{ color: 'white', fontWeight: 'bold' }}>
              Signup
            </Text>
          </TouchableOpacity>

        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },

  heading: {
    fontSize: 26,
    color: 'white',
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: 'bold',
  },

  card: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 20,
    elevation: 5,
  },

  input: {
    backgroundColor: '#f1f2f6',
    padding: 12,
    borderRadius: 10,
    marginVertical: 8,
  },

  button: {
    backgroundColor: '#6c5ce7',
    padding: 14,
    borderRadius: 10,
    marginTop: 10,
    alignItems: 'center',
  },
});