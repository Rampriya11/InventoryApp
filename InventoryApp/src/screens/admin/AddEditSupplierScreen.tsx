import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Button, Card, Input, ScreenWrapper } from '../../components/common';
import { supplierService } from '../../services/supplierService';
import { theme } from '../../theme';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const AddEditSupplierScreen = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const editingSupplier = route.params?.supplier;
  const isEditing = Boolean(editingSupplier?.id);
  const [form, setForm] = useState({
    name: editingSupplier?.name || '',
    contactPerson: editingSupplier?.contactPerson || '',
    email: editingSupplier?.email || '',
    phone: editingSupplier?.phone || '',
    address: editingSupplier?.address || '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const title = useMemo(() => (isEditing ? 'Edit Supplier' : 'Add Supplier'), [isEditing]);

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: '' }));
    }
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};

    if (!form.name.trim()) {
      nextErrors.name = 'Supplier name is required.';
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!form.phone.trim()) {
      nextErrors.phone = 'Phone number is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) {
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        contactPerson: form.contactPerson.trim(),
        address: {
          street: form.address.trim(),
        },
      };

      if (isEditing) {
        await supplierService.updateSupplier(editingSupplier.id, payload);
      } else {
        await supplierService.createSupplier(payload);
      }

      Alert.alert('Success', `Supplier ${isEditing ? 'updated' : 'created'} successfully.`);
      navigation.goBack();
    } catch (error: any) {
      Alert.alert('Save Failed', error?.message || 'Could not save supplier');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!isEditing) {
      navigation.goBack();
      return;
    }

    Alert.alert('Delete Supplier', `Delete ${form.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            setSaving(true);
            await supplierService.deleteSupplier(editingSupplier.id);
            navigation.goBack();
          } catch (error: any) {
            Alert.alert('Delete Failed', error?.message || 'Could not delete supplier');
          } finally {
            setSaving(false);
          }
        },
      },
    ]);
  };

  return (
    <ScreenWrapper>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>{title}</Text>

        <Card>
          <Text style={styles.sectionTitle}>Supplier Details</Text>
          <Input label="Supplier Name" value={form.name} onChangeText={(value) => updateField('name', value)} error={errors.name} autoFocus />

          <Text style={styles.groupLabel}>Contact Info</Text>
          <Input label="Contact Person" value={form.contactPerson} onChangeText={(value) => updateField('contactPerson', value)} />
          <Input
            label="Email"
            value={form.email}
            onChangeText={(value) => updateField('email', value)}
            keyboardType="email-address"
            autoCapitalize="none"
            error={errors.email}
          />
          <Input label="Phone" value={form.phone} onChangeText={(value) => updateField('phone', value)} error={errors.phone} />

          <Text style={styles.groupLabel}>Address</Text>
          <Input label="Address" value={form.address} onChangeText={(value) => updateField('address', value)} />
        </Card>

        <View style={styles.buttonRow}>
          <Button title="Save" onPress={handleSave} loading={saving} style={styles.flexButton} />
          <Button title="Cancel" variant="outline" onPress={() => navigation.goBack()} style={styles.flexButton} />
        </View>
        {isEditing ? <Button title="Delete Supplier" variant="danger" onPress={handleDelete} style={styles.deleteButton} /> : null}
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: theme.typography.h2.fontSize,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: theme.spacing.l,
  },
  sectionTitle: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: theme.spacing.m,
  },
  groupLabel: {
    marginTop: theme.spacing.s,
    marginBottom: theme.spacing.s,
    color: theme.colors.textSecondary,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: theme.spacing.s,
    marginBottom: theme.spacing.m,
  },
  flexButton: {
    flex: 1,
  },
  deleteButton: {
    marginBottom: theme.spacing.l,
  },
});
