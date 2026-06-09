import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useRef, useState } from 'react';
import {
    Animated,
    Image,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function HomeScreen({ navigation }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const loadUser = async () => {
    try {
      const data = await AsyncStorage.getItem('currentUser');
      const theme = await AsyncStorage.getItem('darkMode');

      setDarkMode(theme === 'true');

      if (!data) {
        navigation.replace('Login');
        return;
      }

      const parsedUser = JSON.parse(data);

      if (!parsedUser) {
        navigation.replace('Login');
        return;
      }

      // Restore profileUri from separate key if it was cleared by logout
      if (!parsedUser.profileUri) {
        const savedUri = await AsyncStorage.getItem('savedProfileUri_' + (parsedUser.email || parsedUser.username));
        if (savedUri) {
          parsedUser.profileUri = savedUri;
          await AsyncStorage.setItem('currentUser', JSON.stringify(parsedUser));
        }
      }

      setUser(parsedUser);

      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 700,
          useNativeDriver: true,
        }),
      ]).start();
    } catch (error) {
      console.log(error);
      navigation.replace('Login');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadUser();
    }, [])
  );

  const toggleDarkMode = async () => {
    const newTheme = !darkMode;
    setDarkMode(newTheme);
    await AsyncStorage.setItem('darkMode', newTheme.toString());
  };

  const logout = async () => {
    await AsyncStorage.removeItem('currentUser');
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: darkMode ? '#0B1220' : '#F5F6FA' }]}>
        <Text style={{ color: darkMode ? '#fff' : '#000', fontSize: 16 }}>Loading profile...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <View style={[styles.center, { backgroundColor: darkMode ? '#0B1220' : '#F5F6FA' }]}>
        <Text style={{ color: darkMode ? '#fff' : '#000' }}>No user found</Text>
      </View>
    );
  }

  const bg = darkMode ? '#0B1220' : '#F3F4F6';
  const cardBg = darkMode ? '#1B2A41' : '#FFFFFF';
  const infoBox = darkMode ? '#334155' : '#F3F0F7';
  const textColor = darkMode ? '#FFFFFF' : '#111827';
  const subText = darkMode ? '#AAB4C5' : '#6B7280';

  // Compute initials from username
  const parts = (user.username || 'U').split(' ').filter(Boolean);
  const initials = parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : (parts[0] || 'U').slice(0, 2).toUpperCase();

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle="light-content" />

      {/* HEADER */}
      <LinearGradient
        colors={['#2563EB', '#7E22CE', '#C026D3']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Hello, {user.username || 'Ahmed'}</Text>
            <Text style={styles.headerSubtitle}>Welcome back!</Text>
          </View>

          <View style={styles.headerIcons}>
            <TouchableOpacity style={styles.circleIcon} onPress={toggleDarkMode}>
              <Ionicons
                name={darkMode ? 'sunny-outline' : 'moon-outline'}
                size={18}
                color="#fff"
              />
            </TouchableOpacity>

            <TouchableOpacity style={styles.circleIcon} onPress={() => navigation.navigate('EditProfile')}>
              <Ionicons name="person-outline" size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 30 }}
      >
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
            marginTop: 20,
          }}
        >
          {/* PROFILE CARD */}
          <View style={[styles.profileCard, { backgroundColor: cardBg }]}>
            <View style={styles.profileRow}>

              {/* ── Avatar: show photo if set, else initials ── */}
              {user.profileUri ? (
                <Image source={{ uri: user.profileUri }} style={styles.avatarImg} />
              ) : (
                <LinearGradient
                  colors={['#4F46E5', '#8B5CF6']}
                  style={styles.avatarBox}
                >
                  <Text style={styles.avatarInitials}>{initials}</Text>
                </LinearGradient>
              )}

              <View style={{ marginLeft: 12 }}>
                <Text style={[styles.name, { color: textColor }]}>
                  {user.username || 'Ahmed Khan'}
                </Text>
                <Text style={[styles.department, { color: subText }]}>
                  Computer Science
                </Text>
              </View>
            </View>

            <View style={styles.infoGrid}>
              <View style={[styles.infoItem, { backgroundColor: infoBox }]}>
                <Text style={[styles.infoLabel, { color: subText }]}>SAP ID</Text>
                <Text style={[styles.infoValue, { color: textColor }]}>
                  {user.sapId || '70112345'}
                </Text>
              </View>

              <View style={[styles.infoItem, { backgroundColor: infoBox }]}>
                <Text style={[styles.infoLabel, { color: subText }]}>Semester</Text>
                <Text style={[styles.infoValue, { color: textColor }]}>
                  {user.semester || '6th'}
                </Text>
              </View>

              <View style={[styles.infoItem, { backgroundColor: infoBox }]}>
                <Text style={[styles.infoLabel, { color: subText }]}>GPA</Text>
                <Text style={[styles.infoValue, { color: textColor }]}>
                  {user.gpa || '8.7'}
                </Text>
              </View>

              <View style={[styles.infoItem, { backgroundColor: infoBox }]}>
                <Text style={[styles.infoLabel, { color: subText }]}>CGPA</Text>
                <Text style={[styles.infoValue, { color: textColor }]}>
                  {user.cgpa || '8.5'}
                </Text>
              </View>
            </View>
          </View>

          {/* MENU CARDS */}
          <TouchableOpacity
            style={[styles.menuCard, { backgroundColor: cardBg }]}
            onPress={() => navigation.navigate('EditProfile')}
            activeOpacity={0.85}
          >
            <LinearGradient colors={['#2563EB', '#06B6D4']} style={styles.menuIcon}>
              <Feather name="edit-2" size={18} color="#fff" />
            </LinearGradient>

            <View style={{ flex: 1 }}>
              <Text style={[styles.menuTitle, { color: textColor }]}>Edit Profile</Text>
              <Text style={[styles.menuSub, { color: subText }]}>Update your information</Text>
            </View>

            <Ionicons name="chevron-forward" size={20} color={subText} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuCard, { backgroundColor: cardBg }]}
            onPress={() => navigation.navigate('Settings')}
            activeOpacity={0.85}
          >
            <LinearGradient colors={['#D946EF', '#8B5CF6']} style={styles.menuIcon}>
              <Ionicons name="settings-outline" size={18} color="#fff" />
            </LinearGradient>

            <View style={{ flex: 1 }}>
              <Text style={[styles.menuTitle, { color: textColor }]}>Settings</Text>
              <Text style={[styles.menuSub, { color: subText }]}>Manage preferences</Text>
            </View>

            <Ionicons name="chevron-forward" size={20} color={subText} />
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.menuCard, { backgroundColor: cardBg }]}
            onPress={() => navigation.navigate('Courses')}
            activeOpacity={0.85}
          >
            <LinearGradient colors={['#F97316', '#EF4444']} style={styles.menuIcon}>
              <MaterialCommunityIcons name="book-open-page-variant-outline" size={18} color="#fff" />
            </LinearGradient>

            <View style={{ flex: 1 }}>
              <Text style={[styles.menuTitle, { color: textColor }]}>Enrolled Courses</Text>
              <Text style={[styles.menuSub, { color: subText }]}>View your courses</Text>
            </View>

            <Ionicons name="chevron-forward" size={20} color={subText} />
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  header: {
    height: 140,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    paddingTop: 50,
    paddingHorizontal: 18,
  },

  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },

  headerTitle: {
    color: '#fff',
    fontSize: 30,
    fontWeight: '800',
  },

  headerSubtitle: {
    color: '#E5E7EB',
    fontSize: 14,
    marginTop: 4,
  },

  headerIcons: {
    flexDirection: 'row',
    gap: 10,
  },

  circleIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },

  profileCard: {
    marginHorizontal: 16,
    borderRadius: 18,
    padding: 16,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
  },

  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },

  /* Avatar: gradient box (no photo) */
  avatarBox: {
    width: 54,
    height: 54,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitials: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 1,
  },

  /* Avatar: actual photo */
  avatarImg: {
    width: 54,
    height: 54,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#8B5CF6',
  },

  name: {
    fontSize: 20,
    fontWeight: '800',
  },

  department: {
    fontSize: 13,
    marginTop: 2,
  },

  infoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },

  infoItem: {
    width: '48%',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },

  infoLabel: {
    fontSize: 12,
    marginBottom: 6,
  },

  infoValue: {
    fontSize: 18,
    fontWeight: '800',
  },

  menuCard: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },

  menuIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },

  menuTitle: {
    fontSize: 17,
    fontWeight: '800',
  },

  menuSub: {
    fontSize: 12,
    marginTop: 2,
  },
});