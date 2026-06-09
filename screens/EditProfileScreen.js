import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import {
    ActionSheetIOS,
    Alert,
    Animated,
    Dimensions,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

// ── Small helper components ───────────────────────────────
const ChevronDown = () => (
  <Text style={{ color: '#7E22CE', fontSize: 16, fontWeight: '700' }}>▾</Text>
);
const SaveIcon = () => (
  <Text style={{ color: '#fff', fontSize: 16, marginRight: 8 }}>💾</Text>
);

const SEMESTERS = [
  '1st Semester', '2nd Semester', '3rd Semester', '4th Semester',
  '5th Semester', '6th Semester', '7th Semester', '8th Semester',
];

// ── Main Screen ───────────────────────────────────────────
export default function EditProfileScreen({ navigation }) {
  const [fullName, setFullName]       = useState('');
  const [semester, setSemester]       = useState('5th Semester');
  const [gpa, setGpa]                 = useState('');
  const [cgpa, setCgpa]               = useState('');
  const [sapId, setSapId]             = useState('');
  const [email, setEmail]             = useState('');
  const [phone, setPhone]             = useState('');
  const [darkMode, setDarkMode]       = useState(false);
  const [showPicker, setShowPicker]   = useState(false);
  const [initials, setInitials]       = useState('JO');
  const [profileUri, setProfileUri]   = useState(null); // local image URI

  const fadeAnim    = useRef(new Animated.Value(0)).current;
  const slideAnim   = useRef(new Animated.Value(40)).current;
  const cameraScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    loadData();
    Animated.parallel([
      Animated.timing(fadeAnim,  { toValue: 1, duration: 650, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 650, useNativeDriver: true }),
    ]).start();
  }, []);

  // ── Load stored data ─────────────────────────────────────
  const loadData = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('darkMode');
      setDarkMode(savedTheme === 'true');

      const raw = await AsyncStorage.getItem('currentUser');
      if (raw) {
        const user = JSON.parse(raw);
        setFullName(user.username  || '');
        setEmail(user.email        || '');
        setPhone(user.phone        || '');
        setSapId(user.sapId        || '');
        setSemester(user.semester  || '5th Semester');
        setGpa(user.gpa            || '');
        setCgpa(user.cgpa          || '');
        if (user.profileUri) setProfileUri(user.profileUri);

        const parts = (user.username || '').split(' ').filter(Boolean);
        if (parts.length >= 2) {
          setInitials((parts[0][0] + parts[1][0]).toUpperCase());
        } else if (parts.length === 1) {
          setInitials(parts[0].slice(0, 2).toUpperCase());
        }
      }
    } catch (_) {}
  };

  // ── Image picker ─────────────────────────────────────────
  const requestAndPick = async (useCamera) => {
    try {
      let permResult;
      if (useCamera) {
        permResult = await ImagePicker.requestCameraPermissionsAsync();
      } else {
        permResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      }

      if (permResult.status !== 'granted') {
        Alert.alert(
          'Permission Required',
          `Please allow ${useCamera ? 'camera' : 'gallery'} access in your device settings.`,
        );
        return;
      }

      const result = useCamera
        ? await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          })
        : await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
          });

      if (!result.canceled && result.assets?.[0]?.uri) {
        setProfileUri(result.assets[0].uri);
        // Pulse the camera badge as feedback
        Animated.sequence([
          Animated.timing(cameraScale, { toValue: 1.35, duration: 120, useNativeDriver: true }),
          Animated.timing(cameraScale, { toValue: 1,    duration: 120, useNativeDriver: true }),
        ]).start();
      }
    } catch (_) {
      Alert.alert('Error', 'Could not open image picker.');
    }
  };

  const handleAvatarPress = () => {
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Cancel', '📷  Take Photo', '🖼️  Choose from Gallery', '🗑️  Remove Photo'],
          destructiveButtonIndex: 3,
          cancelButtonIndex: 0,
        },
        (idx) => {
          if (idx === 1) requestAndPick(true);
          else if (idx === 2) requestAndPick(false);
          else if (idx === 3) setProfileUri(null);
        },
      );
    } else {
      Alert.alert('Profile Photo', 'Choose an option', [
        { text: '📷  Take Photo',          onPress: () => requestAndPick(true)  },
        { text: '🖼️  Choose from Gallery', onPress: () => requestAndPick(false) },
        { text: '🗑️  Remove Photo',         style: 'destructive', onPress: () => setProfileUri(null) },
        { text: 'Cancel',                   style: 'cancel' },
      ]);
    }
  };

  // ── Save ─────────────────────────────────────────────────
  const handleSave = async () => {
    try {
      const raw  = await AsyncStorage.getItem('currentUser');
      const user = raw ? JSON.parse(raw) : {};

      const updatedUser = {
        ...user,
        username:   fullName   || user.username,
        email:      email      || user.email,
        phone:      phone      || user.phone,
        sapId:      sapId      || user.sapId,
        semester:   semester   || user.semester,
        gpa:        gpa        || user.gpa,
        cgpa:       cgpa       || user.cgpa,
        profileUri: profileUri ?? user.profileUri ?? null,
      };

      await AsyncStorage.setItem('currentUser', JSON.stringify(updatedUser));
      Alert.alert('Success', 'Profile updated successfully!');
      navigation.goBack();
    } catch (_) {
      Alert.alert('Error', 'Failed to save profile.');
    }
  };

  const theme = darkMode ? darkTheme : lightTheme;

  // ── Render ────────────────────────────────────────────────
  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: theme.pageBg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" />

      {/* ── HEADER ── */}
      <LinearGradient
        colors={['#2563EB', '#7E22CE', '#C026D3']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.header}
      >
        {/* Back arrow only */}
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>

        {/* Title row: avatar left, text right */}
        <View style={styles.titleRow}>
          <TouchableOpacity onPress={handleAvatarPress} activeOpacity={0.85} style={styles.avatarWrap}>
            {profileUri ? (
              <Image source={{ uri: profileUri }} style={styles.avatarImg} />
            ) : (
              <LinearGradient colors={['#4F46E5', '#8B5CF6']} style={styles.avatar}>
                <Text style={styles.avatarText}>{initials}</Text>
              </LinearGradient>
            )}
            <Animated.View style={[styles.cameraBadge, { transform: [{ scale: cameraScale }] }]}>
              <Text style={styles.cameraIcon}>📷</Text>
            </Animated.View>
          </TouchableOpacity>

          <View style={styles.titleTextWrap}>
            <Text style={styles.headerTitle}>Edit Profile</Text>
            <Text style={styles.headerSub}>Update your information</Text>
            <Text style={styles.tapHint}>Tap photo to change</Text>
          </View>
        </View>
      </LinearGradient>

      {/* ── FORM CARD ── */}
      <Animated.View
        style={[styles.cardWrapper, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
      >
        <ScrollView
          style={[styles.card, { backgroundColor: theme.card }]}
          contentContainerStyle={{ paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Full Name */}
          <Text style={[styles.label, { color: theme.label }]}>
            <Text style={styles.labelIcon}>👤  </Text>Full Name
          </Text>
          <TextInput
            placeholder="Enter full name"
            placeholderTextColor={theme.placeholder}
            value={fullName}
            onChangeText={setFullName}
            style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
          />

          {/* Current Semester */}
          <Text style={[styles.label, { color: theme.label }]}>
            <Text style={styles.labelIcon}>📅  </Text>Current Semester
          </Text>
          <TouchableOpacity
            style={[styles.input, styles.dropdownRow, { backgroundColor: theme.inputBg, borderColor: theme.border }]}
            onPress={() => setShowPicker(!showPicker)}
            activeOpacity={0.8}
          >
            <Text style={{ color: theme.text, fontSize: 15 }}>{semester}</Text>
            <ChevronDown />
          </TouchableOpacity>

          {showPicker && (
            <View style={[styles.pickerBox, { backgroundColor: theme.card, borderColor: theme.border }]}>
              {SEMESTERS.map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.pickerItem, semester === s && { backgroundColor: '#EDE9FE' }]}
                  onPress={() => { setSemester(s); setShowPicker(false); }}
                >
                  <Text style={{
                    color: semester === s ? '#7E22CE' : theme.text,
                    fontWeight: semester === s ? '700' : '400',
                  }}>
                    {s}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* GPA */}
          <Text style={[styles.label, { color: theme.label }]}>Current GPA</Text>
          <TextInput
            placeholder="e.g. 3.75"
            placeholderTextColor={theme.placeholder}
            value={gpa}
            onChangeText={setGpa}
            keyboardType="decimal-pad"
            style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
          />

          {/* CGPA */}
          <Text style={[styles.label, { color: theme.label }]}>Cumulative CGPA</Text>
          <TextInput
            placeholder="e.g. 3.68"
            placeholderTextColor={theme.placeholder}
            value={cgpa}
            onChangeText={setCgpa}
            keyboardType="decimal-pad"
            style={[styles.input, { backgroundColor: theme.inputBg, color: theme.text, borderColor: theme.border }]}
          />

          {/* SAP ID — read only */}
          <Text style={[styles.label, { color: theme.label }]}>SAP ID (Read-only)</Text>
          <View style={[styles.input, styles.readonlyWrap, { backgroundColor: theme.readonlyBg, borderColor: theme.border }]}>
            <Text style={{ color: theme.placeholder, fontSize: 15 }}>{sapId || 'SAP689932'}</Text>
          </View>

          {/* Save Changes */}
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} activeOpacity={0.85}>
            <LinearGradient
              colors={['#2563EB', '#7E22CE']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.saveGradient}
            >
              <SaveIcon />
              <Text style={styles.saveText}>Save Changes</Text>
            </LinearGradient>
          </TouchableOpacity>

          {/* Cancel */}
          <TouchableOpacity
            style={[styles.cancelBtn, { borderColor: theme.border }]}
            onPress={() => navigation.goBack()}
            activeOpacity={0.75}
          >
            <Text style={[styles.cancelText, { color: theme.text }]}>Cancel</Text>
          </TouchableOpacity>
        </ScrollView>
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

// ── THEMES ────────────────────────────────────────────────
const lightTheme = {
  pageBg:      '#F5F3FF',
  card:        '#FFFFFF',
  text:        '#1F1F2E',
  label:       '#4B5563',
  inputBg:     '#FAFAFA',
  readonlyBg:  '#F3F4F6',
  border:      '#E5E7EB',
  placeholder: '#9CA3AF',
};

const darkTheme = {
  pageBg:      '#0F0F1A',
  card:        '#1C1C2E',
  text:        '#F0F0FF',
  label:       '#A0A0C0',
  inputBg:     '#252535',
  readonlyBg:  '#1A1A2A',
  border:      '#333355',
  placeholder: '#606080',
};

// ── STYLES ────────────────────────────────────────────────
const AVATAR_SIZE = 90;

const styles = StyleSheet.create({
  root: { flex: 1 },

  header: {
    paddingTop: Platform.OS === 'ios' ? 48 : 34,
    paddingHorizontal: 18,
    paddingBottom: 20,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
  },

  backBtn:   { marginBottom: 10 },
  backArrow: { color: '#E9D5FF', fontSize: 22, fontWeight: '300' },

  /* Title row: avatar + text side by side */
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  titleTextWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.3 },
  headerSub:   { fontSize: 12, color: '#DDD6FE', marginTop: 2 },

  /* Avatar */
  avatarWrap: {
    position: 'relative',
  },
  avatar: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  avatarImg: {
    width: AVATAR_SIZE,
    height: AVATAR_SIZE,
    borderRadius: AVATAR_SIZE / 2,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.55)',
  },
  avatarText: { fontSize: 30, fontWeight: '800', color: '#fff', letterSpacing: 1 },

  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#7E22CE',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
      },
      android: { elevation: 4 },
    }),
  },
  cameraIcon: { fontSize: 14 },

  tapHint: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.70)',
    fontWeight: '500',
    marginTop: 3,
  },

  /* Card */
  cardWrapper: { flex: 1 },
  card: {
    flex: 1,
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 20,
    ...Platform.select({
      ios: {
        shadowColor: '#7C3AED',
        shadowOpacity: 0.10,
        shadowRadius: 14,
        shadowOffset: { width: 0, height: 4 },
      },
      android: { elevation: 6 },
    }),
  },

  label:     { fontSize: 13, fontWeight: '600', marginBottom: 6, marginTop: 4, letterSpacing: 0.1 },
  labelIcon: { fontSize: 13 },

  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    marginBottom: 14,
  },
  dropdownRow:  { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  readonlyWrap: { justifyContent: 'center' },

  pickerBox:  { borderWidth: 1, borderRadius: 12, marginTop: -10, marginBottom: 14, overflow: 'hidden' },
  pickerItem: { paddingVertical: 11, paddingHorizontal: 14 },

  saveBtn:      { borderRadius: 14, overflow: 'hidden', marginTop: 10, marginBottom: 10 },
  saveGradient: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 15, borderRadius: 14 },
  saveText:     { color: '#fff', fontWeight: '700', fontSize: 16 },

  cancelBtn:  { borderWidth: 1, borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  cancelText: { fontSize: 15, fontWeight: '600' },
});