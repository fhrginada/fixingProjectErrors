import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const PROFILE_KEY = 'nurse_profile_v1';

type ProfileData = {
  fullName: string;
  email: string;
  phone: string;
  department: string;
  licenseNumber: string;
  yearsOfExperience: string;
  photoUri: string | null;
};

const DEFAULT_PROFILE: ProfileData = {
  fullName: 'Nurse Name',
  email: 'nurse@example.com',
  phone: '+1 234 567 8900',
  department: 'Orthopedic Unit',
  licenseNumber: 'RN-12345',
  yearsOfExperience: '5',
  photoUri: null,
};

const ProfileScreen = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [fullName, setFullName] = useState(DEFAULT_PROFILE.fullName);
  const [email, setEmail] = useState(DEFAULT_PROFILE.email);
  const [phone, setPhone] = useState(DEFAULT_PROFILE.phone);
  const [department, setDepartment] = useState(DEFAULT_PROFILE.department);
  const [licenseNumber, setLicenseNumber] = useState(DEFAULT_PROFILE.licenseNumber);
  const [yearsOfExperience, setYearsOfExperience] = useState(DEFAULT_PROFILE.yearsOfExperience);
  const [photoUri, setPhotoUri] = useState<string | null>(DEFAULT_PROFILE.photoUri);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const raw = await AsyncStorage.getItem(PROFILE_KEY);
        if (raw) {
          const saved: ProfileData = JSON.parse(raw);
          setFullName(saved.fullName);
          setEmail(saved.email);
          setPhone(saved.phone);
          setDepartment(saved.department);
          setLicenseNumber(saved.licenseNumber);
          setYearsOfExperience(saved.yearsOfExperience);
          setPhotoUri(saved.photoUri ?? null);
        }
      } catch (_) {
        // ignore load errors
      }
    };
    loadProfile();
  }, []);

  const handleSave = async () => {
    try {
      const data: ProfileData = {
        fullName,
        email,
        phone,
        department,
        licenseNumber,
        yearsOfExperience,
        photoUri,
      };
      await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(data));
      setIsEditing(false);
      Alert.alert('Success', 'Profile updated successfully');
    } catch (e) {
      Alert.alert('Error', 'Could not save your profile.');
    }
  };

  const handleCancel = async () => {
    try {
      const raw = await AsyncStorage.getItem(PROFILE_KEY);
      const saved: ProfileData | null = raw ? JSON.parse(raw) : null;
      const source = saved ?? DEFAULT_PROFILE;
      setFullName(source.fullName);
      setEmail(source.email);
      setPhone(source.phone);
      setDepartment(source.department);
      setLicenseNumber(source.licenseNumber);
      setYearsOfExperience(source.yearsOfExperience);
      setPhotoUri(source.photoUri ?? null);
    } catch (_) {
      // ignore
    }
    setIsEditing(false);
  };

  const requestMediaPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Media library permission is needed to choose a photo.');
      return false;
    }
    return true;
  };

  const handleChangePhoto = async () => {
    const ok = await requestMediaPermission();
    if (!ok) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
      base64: false,
      allowsEditing: true,
      aspect: [1, 1],
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setPhotoUri(result.assets[0].uri);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => router.replace('/'),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.replace('/nurse-dashboard')}
          >
            <Ionicons name="arrow-back" size={24} color="#1A1A2E" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Nurse Profile</Text>
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => (isEditing ? handleSave() : setIsEditing(true))}
          >
            <Text style={styles.editButtonText}>
              {isEditing ? 'Save' : 'Edit'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Profile Picture Section */}
        <View style={styles.profileSection}>
          <View style={styles.avatarContainer}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.avatarImage} />
            ) : (
              <MaterialIcons name="person" size={60} color="#007BFF" />
            )}
            {photoUri && (
              <View style={styles.photoCircleOverlay}>
                {/* Empty overlay border when image exists */}
              </View>
            )}
            {isEditing && (
              <TouchableOpacity style={styles.changePhotoBtn} onPress={handleChangePhoto}>
                <Ionicons name="camera" size={18} color="#fff" />
              </TouchableOpacity>
            )}
          </View>
          <Text style={styles.profileName}>{fullName}</Text>
          <Text style={styles.profileRole}>Registered Nurse</Text>
        </View>

        {/* Profile Information */}
        <View style={styles.infoSection}>
          {/* Full Name */}
          <View style={styles.infoItem}>
            <View style={styles.infoLabelContainer}>
              <Ionicons name="person-outline" size={20} color="#666" />
              <Text style={styles.infoLabel}>Full Name</Text>
            </View>
            {isEditing ? (
              <TextInput
                style={styles.infoInput}
                value={fullName}
                onChangeText={setFullName}
                placeholder="Full Name"
              />
            ) : (
              <Text style={styles.infoValue}>{fullName}</Text>
            )}
          </View>

          {/* Email */}
          <View style={styles.infoItem}>
            <View style={styles.infoLabelContainer}>
              <Ionicons name="mail-outline" size={20} color="#666" />
              <Text style={styles.infoLabel}>Email</Text>
            </View>
            {isEditing ? (
              <TextInput
                style={styles.infoInput}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                placeholder="Email"
              />
            ) : (
              <Text style={styles.infoValue}>{email}</Text>
            )}
          </View>

          {/* Phone */}
          <View style={styles.infoItem}>
            <View style={styles.infoLabelContainer}>
              <Ionicons name="call-outline" size={20} color="#666" />
              <Text style={styles.infoLabel}>Phone</Text>
            </View>
            {isEditing ? (
              <TextInput
                style={styles.infoInput}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="Phone"
              />
            ) : (
              <Text style={styles.infoValue}>{phone}</Text>
            )}
          </View>

          {/* Department */}
          <View style={styles.infoItem}>
            <View style={styles.infoLabelContainer}>
              <MaterialIcons name="domain" size={20} color="#666" />
              <Text style={styles.infoLabel}>Department</Text>
            </View>
            {isEditing ? (
              <TextInput
                style={styles.infoInput}
                value={department}
                onChangeText={setDepartment}
                placeholder="Department"
              />
            ) : (
              <Text style={styles.infoValue}>{department}</Text>
            )}
          </View>

          {/* License Number */}
          <View style={styles.infoItem}>
            <View style={styles.infoLabelContainer}>
              <MaterialIcons name="badge" size={20} color="#666" />
              <Text style={styles.infoLabel}>License Number</Text>
            </View>
            {isEditing ? (
              <TextInput
                style={styles.infoInput}
                value={licenseNumber}
                onChangeText={setLicenseNumber}
                placeholder="License Number"
              />
            ) : (
              <Text style={styles.infoValue}>{licenseNumber}</Text>
            )}
          </View>

          {/* Years of Experience */}
          <View style={styles.infoItem}>
            <View style={styles.infoLabelContainer}>
              <MaterialIcons name="work-outline" size={20} color="#666" />
              <Text style={styles.infoLabel}>Years of Experience</Text>
            </View>
            {isEditing ? (
              <TextInput
                style={styles.infoInput}
                value={yearsOfExperience}
                onChangeText={setYearsOfExperience}
                keyboardType="numeric"
                placeholder="Years of Experience"
              />
            ) : (
              <Text style={styles.infoValue}>{yearsOfExperience} years</Text>
            )}
          </View>
        </View>

        {/* Action Buttons */}
        {isEditing && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleCancel}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Logout Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={20} color="#fff" />
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>

        {/* Footer Spacing */}
        <View style={styles.footer} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1A2E',
  },
  editButton: {
    padding: 8,
  },
  editButtonText: {
    fontSize: 16,
    color: '#007BFF',
    fontWeight: '600',
  },
  profileSection: {
    alignItems: 'center',
    paddingVertical: 32,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  avatarContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#f0f8ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 3,
    borderColor: '#007BFF',
    position: 'relative',
  },
  avatarImage: {
    width: 114,
    height: 114,
    borderRadius: 57,
  },
  changePhotoBtn: {
    position: 'absolute',
    right: 4,
    bottom: 4,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#007BFF',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  photoCircleOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 60,
    borderWidth: 0,
    borderColor: '#007BFF',
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginBottom: 4,
  },
  profileRole: {
    fontSize: 16,
    color: '#666',
  },
  infoSection: {
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  infoItem: {
    marginBottom: 24,
  },
  infoLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    color: '#1A1A2E',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  infoInput: {
    fontSize: 16,
    color: '#1A1A2E',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007BFF',
  },
  actionButtons: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 8,
    paddingVertical: 14,
    backgroundColor: '#dc3545',
    borderRadius: 8,
  },
  logoutButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
    marginLeft: 8,
  },
  footer: {
    height: 40,
  },
});

export default ProfileScreen;

