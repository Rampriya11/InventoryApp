import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Button, Card, Input, ScreenWrapper } from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { userService } from '../../services/userService';
import { theme } from '../../theme';

export const AdminProfileScreen = ({ navigation }: any) => {
  const { user, logout, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
  }, [user?.name]);

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  };

  const handleSave = async () => {
    if (!user?.id || !name.trim()) {
      Alert.alert('Validation Error', 'Name is required.');
      return;
    }

    try {
      setIsSaving(true);
      await userService.updateUser(user.id, { name: name.trim() });
      updateUser({ name: name.trim() });
      setEditing(false);
      Alert.alert('Profile Updated', 'Your profile changes were saved.');
    } catch (error: any) {
      Alert.alert('Save Failed', error?.message || 'Could not save your profile');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScreenWrapper>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>{(user?.name || 'A').trim().charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.heroTextWrap}>
            <Text style={styles.heroTitle}>{user?.name}</Text>
            <Text style={styles.heroSubtitle}>{user?.email}</Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleBadgeText}>ADMIN</Text>
            </View>
          </View>
        </View>

        <Card>
          <Text style={styles.sectionTitle}>Profile Details</Text>
          <Input label="Full Name" value={name} onChangeText={setName} editable={editing} />
          <Input label="Email" value={user?.email || ''} onChangeText={() => {}} editable={false} />
          <Input label="Role" value={(user?.role || '').toUpperCase()} onChangeText={() => {}} editable={false} />
          {editing ? (
            <View style={styles.buttonRow}>
              <Button title="Save Changes" onPress={handleSave} loading={isSaving} style={styles.flexButton} />
              <Button
                title="Cancel"
                variant="outline"
                onPress={() => {
                  setName(user?.name || '');
                  setEditing(false);
                }}
                style={styles.flexButton}
              />
            </View>
          ) : (
            <Button title="Edit Profile" variant="outline" onPress={() => setEditing(true)} />
          )}
        </Card>

        <Card style={styles.summaryCard}>
          <Text style={styles.sectionTitle}>Account Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Access level</Text>
            <Text style={styles.summaryValue}>Full admin access</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Data sync</Text>
            <Text style={styles.summaryValue}>Live backend</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Session</Text>
            <Text style={styles.summaryValue}>Authenticated</Text>
          </View>
        </Card>

        <Card>
          <Text style={styles.sectionTitle}>Workspace</Text>
          <Button
            title="System Settings"
            variant="outline"
            onPress={() => navigation.getParent()?.navigate('SystemSettings')}
            style={styles.actionButton}
          />
          <Button title="Logout" onPress={handleLogout} variant="danger" />
        </Card>
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  heroCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.l,
    marginBottom: theme.spacing.l,
  },
  avatarContainer: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: theme.colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 30,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  heroTextWrap: {
    flex: 1,
    marginLeft: theme.spacing.m,
  },
  heroTitle: {
    fontSize: theme.typography.h2.fontSize,
    fontWeight: '700',
    color: theme.colors.white,
  },
  heroSubtitle: {
    marginTop: 4,
    color: `${theme.colors.white}CC`,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    marginTop: theme.spacing.s,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: `${theme.colors.secondary}CC`,
  },
  roleBadgeText: {
    color: theme.colors.white,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  sectionTitle: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: theme.spacing.m,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: theme.spacing.s,
  },
  flexButton: {
    flex: 1,
  },
  summaryCard: {
    backgroundColor: '#F6FAFD',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.s,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.colors.border,
  },
  summaryLabel: {
    color: theme.colors.textSecondary,
  },
  summaryValue: {
    color: theme.colors.text,
    fontWeight: '600',
  },
  actionButton: {
    marginBottom: theme.spacing.s,
  },
});
