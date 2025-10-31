import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { router, useFocusEffect } from 'expo-router';
import React, { useCallback, useState } from 'react';
import {
  Alert,
  Dimensions,
  ImageBackground,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import FooterButton from '../components/FooterButton';
import PatientCard from '../components/PatientCard';
import TaskItem from '../components/TaskItem';

const PROFILE_KEY = 'nurse_profile_v1';

const NurseDashboardScreen = () => {
  const screenWidth = Dimensions.get('window').width;
  const isTablet = screenWidth >= 768;
  const TOP_BANNER = require('../assets/images/WhatsApp Image 2025-10-31 at 18.27.23_d6154260.jpg');
  // Responsive hero height (smaller on tablets)
  const BANNER_HEIGHT = Math.round(screenWidth * (isTablet ? 0.26 : 0.32));
  const scaleValue = useSharedValue(1);
  const headerScale = useSharedValue(1);
  const notificationPulse = useSharedValue(1);
  const drawerX = useSharedValue(-280);
  const drawerBackdrop = useSharedValue(0);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskText, setNewTaskText] = useState('');
  const [nurseName, setNurseName] = useState('Nurse');
  const [tasks, setTasks] = useState([
    { id: 1, text: 'Prepare Room 3', completed: false },
    { id: 2, text: 'Administer Medication for J. Doe', completed: true },
    { id: 3, text: 'Follow-up Call with A. Smith', completed: false },
  ]);
  const [patients, setPatients] = useState([
    {
      id: 1,
      name: 'Liam Johnson',
      doctor: 'Dr. Green',
      waitTime: '15 min wait',
      avatar: 'https://via.placeholder.com/50x50/4A90E2/FFFFFF?text=LJ',
    },
    {
      id: 2,
      name: 'Olivia Williams',
      doctor: 'Dr. Carter',
      waitTime: '25 min wait',
      avatar: 'https://via.placeholder.com/50x50/7ED321/FFFFFF?text=OW',
    },
  ]);

  // Load nurse name from profile
  const loadNurseName = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(PROFILE_KEY);
      if (raw) {
        const profile = JSON.parse(raw);
        if (profile.fullName && profile.fullName.trim()) {
          // Extract first name if full name contains space
          const nameParts = profile.fullName.trim().split(' ');
          setNurseName(nameParts[0]);
        } else {
          setNurseName('Nurse');
        }
      }
    } catch (_) {
      // Keep default name on error
    }
  }, []);

  // Load name when screen mounts and when it comes into focus
  useFocusEffect(
    useCallback(() => {
      loadNurseName();
    }, [loadNurseName])
  );

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scaleValue.value }],
    };
  });

  const headerAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: headerScale.value }],
    };
  });

  const notificationAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: notificationPulse.value }],
    };
  });

  React.useEffect(() => {
    notificationPulse.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: 900 }),
        withTiming(1, { duration: 900 })
      ),
      -1,
      true
    );
  }, [notificationPulse]);

  const handleHeaderPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    headerScale.value = withSequence(
      withTiming(0.95, { duration: 100 }),
      withSpring(1, { damping: 15, stiffness: 300 })
    );
  };

  const handleMenuPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    const isClosed = drawerX.value < 0;
    setIsDrawerOpen(isClosed);
    drawerX.value = withTiming(isClosed ? 0 : -280, { duration: 220 });
    drawerBackdrop.value = withTiming(isClosed ? 1 : 0, { duration: 220 });
  }, [drawerX, drawerBackdrop]);

  const handleNotificationPress = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Notifications', 'You have 3 new notifications');
  };

  const handleTaskToggle = useCallback((taskId: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === taskId
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  }, []);

  const handleTaskRename = useCallback((taskId: number, text: string) => {
    const value = text.trim();
    if (!value) return;
    setTasks(prev => prev.map(t => (t.id === taskId ? { ...t, text: value } : t)));
  }, []);

  const handleTaskDelete = useCallback((taskId: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTasks(prev => prev.filter(t => t.id !== taskId));
  }, []);

  const handlePatientPress = (patientId: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const patient = patients.find(p => p.id === patientId);
    Alert.alert(
      'Patient Details',
      `${patient?.name} - ${patient?.doctor}\nWait Time: ${patient?.waitTime}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'View Chart', onPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light) },
        { text: 'Start Consultation', onPress: () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy) }
      ]
    );
  };

  const getCurrentDate = () => {
    const today = new Date();
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    };
    return today.toLocaleDateString('en-US', options);
  };

  const drawerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: drawerX.value }],
  }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: drawerBackdrop.value,
  }));

  const handleAddTask = () => {
    const text = newTaskText.trim();
    if (!text) {
      setIsAddingTask(false);
      setNewTaskText('');
      return;
    }
    const nextId = (tasks[tasks.length - 1]?.id || 0) + 1;
    setTasks([...tasks, { id: nextId, text, completed: false }]);
    setIsAddingTask(false);
    setNewTaskText('');
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F9FAFB" />

      <Animated.View style={[styles.header, headerAnimatedStyle]}>
        <TouchableOpacity
          style={styles.headerButton}
          onPress={handleMenuPress}
          activeOpacity={0.7}
        >
          <MaterialIcons name="menu" size={24} color="#1A1A2E" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.headerTitleContainer}
          onPress={handleHeaderPress}
          activeOpacity={0.8}
        >
          <Text style={styles.headerTitle}>Good Morning, {nurseName}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.headerButton}
          onPress={handleNotificationPress}
          activeOpacity={0.7}
        >
          <MaterialIcons name="notifications" size={24} color="#1A1A2E" />
          <Animated.View style={[styles.notificationBadge, notificationAnimatedStyle]} />
        </TouchableOpacity>
      </Animated.View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <Animated.View style={[styles.goodMorningCard, animatedStyle]}>
          <ImageBackground source={TOP_BANNER} style={[styles.bannerContainer, { height: BANNER_HEIGHT }]} imageStyle={styles.bannerImage}>
            <View style={styles.bannerOverlay} />
            <View style={styles.bannerContent}>
              <View style={styles.bannerIcon}>
                <MaterialIcons name="wb-sunny" size={32} color="#FFD700" />
              </View>
              <View style={styles.bannerText}>
                <Text style={styles.goodMorningText}>Good Morning</Text>
                <Text style={styles.dateText}>{getCurrentDate()}</Text>
              </View>
            </View>
            <View style={styles.patientsWaitingContainer}>
              <MaterialIcons name="people" size={20} color="#1E88E5" />
              <Text style={styles.patientsWaitingText}>
                {patients.length} {patients.length === 1 ? 'patient' : 'patients'} waiting
              </Text>
            </View>
          </ImageBackground>
        </Animated.View>

        <View style={styles.section}>
          <View style={styles.sectionTitleContainer}>
            <MaterialIcons name="assignment" size={24} color="#1E88E5" />
            <Text style={styles.sectionTitle}>Your Tasks</Text>
            <TouchableOpacity style={styles.addTaskButton} onPress={() => setIsAddingTask(true)}>
              <MaterialIcons name="add" size={20} color="#1E88E5" />
              <Text style={styles.addTaskText}>Add Task</Text>
            </TouchableOpacity>
          </View>
          {isAddingTask && (
            <View style={styles.addRow}>
              <TextInput
                value={newTaskText}
                onChangeText={setNewTaskText}
                placeholder="Describe the task..."
                style={styles.addInput}
                returnKeyType="done"
                onSubmitEditing={handleAddTask}
                autoFocus
              />
              <TouchableOpacity onPress={handleAddTask} style={styles.addConfirm}>
                <MaterialIcons name="check" size={18} color="#FFFFFF" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => { setIsAddingTask(false); setNewTaskText(''); }} style={styles.addCancel}>
                <MaterialIcons name="close" size={18} color="#1E293B" />
              </TouchableOpacity>
            </View>
          )}
          {tasks.map((task) => (
            <TaskItem
              key={task.id}
              label={task.text}
              checked={task.completed}
              onToggle={() => handleTaskToggle(task.id)}
              onRename={(val: string) => handleTaskRename(task.id, val)}
              onDelete={() => handleTaskDelete(task.id)}
            />
          ))}
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleContainer}>
              <MaterialIcons name="people" size={24} color="#4CAF50" />
              <Text style={styles.sectionTitle}>Patient Queue</Text>
            </View>
            <TouchableOpacity style={styles.viewAllButton}>
              <Text style={styles.viewAllText}>View All</Text>
              <MaterialIcons name="arrow-forward" size={16} color="#1E88E5" />
            </TouchableOpacity>
          </View>

          {patients.map((patient) => (
            <PatientCard
              key={patient.id}
              name={patient.name}
              doctor={patient.doctor}
              waitTime={patient.waitTime}
              avatar={patient.avatar}
              onPress={() => handlePatientPress(patient.id)}
            />
          ))}
        </View>

        <View style={styles.footer}>
          <FooterButton
            icon={<MaterialIcons name="qr-code-scanner" size={26} color="#1E88E5" />}
            label="Scan QR"
          />
          <FooterButton
            icon={<MaterialIcons name="person-add" size={26} color="#1E88E5" />}
            label="New Patient"
            onPress={(() => router.push('/appointments')) as any}
          />
          <FooterButton
            icon={<MaterialIcons name="search" size={26} color="#1E88E5" />}
            label="Search"
          />
          <FooterButton
            icon={<MaterialIcons name="medication" size={26} color="#1E88E5" />}
            label="Prescriptions"
          />
        </View>
      </ScrollView>
      {/* Sidebar Drawer */}
      <Animated.View style={[styles.backdrop, backdropStyle]} pointerEvents={isDrawerOpen ? 'auto' : 'none'}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={handleMenuPress} />
      </Animated.View>
      <Animated.View style={[styles.drawer, drawerStyle]}>
        <Text style={styles.drawerTitle}>Menu</Text>
        <TouchableOpacity style={styles.drawerItem} onPress={() => {
          handleMenuPress();
          // @ts-ignore - route will be created later
          router.push('/appointments');
        }}>
          <MaterialIcons name="event" size={22} color="#1A1A2E" />
          <Text style={styles.drawerItemText}>Appointments</Text>
        </TouchableOpacity>
        <View style={styles.drawerSpacer} />
        <TouchableOpacity style={styles.drawerItemBottom} onPress={() => {
          handleMenuPress();
          // @ts-ignore - route will be created later
          router.push('/profile');
        }}>
          <MaterialIcons name="person" size={22} color="#1A1A2E" />
          <View style={{ marginLeft: 12 }}>
            <Text style={styles.drawerItemText}>Nurse Profile</Text>
            <Text style={styles.drawerSub}>View and edit profile</Text>
          </View>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  headerButton: {
    padding: 8,
    position: 'relative',
  },
  headerTitleContainer: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1A1A2E',
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF4444',
  },
  scrollView: {
    flex: 1,
  },
  goodMorningCard: {
    marginTop: 0,
    marginBottom: 20,
    marginHorizontal: 0,
    borderRadius: 0,
    backgroundColor: '#FFFFFF',
    shadowColor: '#1E88E5',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    overflow: 'hidden',
  },
  bannerContainer: {
    position: 'relative',
    width: '100%',
  },
  bannerImage: {
    resizeMode: 'cover',
  },
  bannerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(30,136,229,0.15)',
  },
  bannerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 16,
    flex: 1,
  },
  bannerIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  bannerText: {
    flex: 1,
  },
  patientsWaitingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  goodMorningText: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  dateText: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.92)',
    marginBottom: 8,
  },
  patientsWaitingText: {
    fontSize: 16,
    color: '#1E88E5',
    fontWeight: '600',
    marginLeft: 8,
  },
  section: {
    marginHorizontal: 20,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1A2E',
    marginLeft: 8,
  },
  addTaskButton: {
    marginLeft: 'auto',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
  },
  addTaskText: {
    color: '#1E88E5',
    fontWeight: '700',
    marginLeft: 4,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  addInput: {
    flex: 1,
    height: 40,
    paddingHorizontal: 8,
  },
  addConfirm: {
    backgroundColor: '#1E88E5',
    borderRadius: 10,
    padding: 8,
    marginLeft: 8,
  },
  addCancel: {
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 8,
    marginLeft: 6,
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E3F2FD',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  viewAllText: {
    fontSize: 14,
    color: '#1E88E5',
    fontWeight: '600',
    marginRight: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingHorizontal: 20,
    paddingVertical: 24,
    marginBottom: 20,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  drawer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 280,
    backgroundColor: '#FFFFFF',
    paddingTop: 56,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  drawerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1A1A2E',
    marginBottom: 16,
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  drawerItemBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: '#EEF2F7',
  },
  drawerItemText: {
    marginLeft: 12,
    fontSize: 16,
    color: '#1A1A2E',
    fontWeight: '600',
  },
  drawerSub: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 2,
  },
  drawerSpacer: {
    flex: 1,
  },
});

export default NurseDashboardScreen;


