import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Card, ScreenWrapper } from '../../components/common';
import { API_BASE_URL } from '../../services/api';
import { theme } from '../../theme';

const SETTINGS_GROUPS = [
  {
    title: 'Connectivity',
    items: ['Backend-connected admin workflows', `API endpoint: ${API_BASE_URL}`, 'Android cleartext networking enabled for local development'],
  },
  {
    title: 'Data Integrity',
    items: ['Products, suppliers, and staff updates write through the backend', 'Category management updates product records directly', 'Soft-delete rules remain controlled by the API'],
  },
  {
    title: 'Operations',
    items: ['Use Management for supplier and staff maintenance', 'Use Reports to export monthly performance data', 'Use Profile for account-level changes'],
  },
];

export const SettingsScreen = () => {
  return (
    <ScreenWrapper>
      <Text style={styles.title}>System Settings</Text>
      <Text style={styles.subtitle}>Operational overview for this build. Data editing lives in the dedicated management screens.</Text>

      {SETTINGS_GROUPS.map((group) => (
        <Card key={group.title}>
          <Text style={styles.sectionTitle}>{group.title}</Text>
          {group.items.map((item) => (
            <View key={item} style={styles.settingRow}>
              <View style={styles.bullet} />
              <Text style={styles.settingText}>{item}</Text>
            </View>
          ))}
        </Card>
      ))}
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: theme.typography.h2.fontSize,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  subtitle: {
    marginTop: theme.spacing.xs,
    marginBottom: theme.spacing.l,
    color: theme.colors.textSecondary,
    lineHeight: 20,
  },
  sectionTitle: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: theme.spacing.m,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: theme.spacing.s,
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.secondary,
    marginTop: 6,
    marginRight: theme.spacing.s,
  },
  settingText: {
    flex: 1,
    color: theme.colors.text,
    lineHeight: 20,
  },
});
