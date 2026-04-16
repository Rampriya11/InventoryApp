import React, { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { Button, Card, Input, ScreenWrapper } from '../../components/common';
import { productService } from '../../services/productService';
import { SupplierPayload, SupplierRecord, supplierService } from '../../services/supplierService';
import { CreateUserPayload, UserRecord, userService } from '../../services/userService';
import { Role } from '../../utils/mockData';
import { theme } from '../../theme';

type ManagementSection = 'categories' | 'suppliers' | 'staff';

type CategoryRecord = {
  name: string;
  productCount: number;
  lowStockCount: number;
};

const EMPTY_SUPPLIER_FORM = {
  name: '',
  email: '',
  phone: '',
  contactPerson: '',
  address: '',
};

const EMPTY_STAFF_FORM = {
  name: '',
  email: '',
  password: '',
  role: 'staff' as Role,
};

const buildSupplierPayload = (form: typeof EMPTY_SUPPLIER_FORM): SupplierPayload => ({
  name: form.name.trim(),
  email: form.email.trim(),
  phone: form.phone.trim(),
  contactPerson: form.contactPerson.trim(),
  address: {
    street: form.address.trim(),
  },
});

export const ManagementScreen = () => {
  const isFocused = useIsFocused();
  const [activeSection, setActiveSection] = useState<ManagementSection>('categories');
  const [products, setProducts] = useState<any[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierRecord[]>([]);
  const [staff, setStaff] = useState<UserRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [renamedCategory, setRenamedCategory] = useState('');
  const [supplierForm, setSupplierForm] = useState(EMPTY_SUPPLIER_FORM);
  const [editingSupplierId, setEditingSupplierId] = useState<string | null>(null);
  const [staffForm, setStaffForm] = useState(EMPTY_STAFF_FORM);
  const [editingStaffId, setEditingStaffId] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const [productList, supplierList, userList] = await Promise.all([
        productService.getProducts(),
        supplierService.getSupplierRecords(),
        userService.getUsers(),
      ]);

      setProducts(productList);
      setSuppliers(supplierList);
      setStaff(userList.filter((user) => user.role !== 'admin' && user.isActive));
    } catch (error: any) {
      Alert.alert('Load Failed', error?.message || 'Could not load management data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isFocused) {
      loadData();
    }
  }, [isFocused]);

  const categories = useMemo<CategoryRecord[]>(() => {
    const grouped = products.reduce((acc: Record<string, CategoryRecord>, product) => {
      if (!acc[product.category]) {
        acc[product.category] = {
          name: product.category,
          productCount: 0,
          lowStockCount: 0,
        };
      }

      acc[product.category].productCount += 1;
      if (product.stock <= product.minStockLevel) {
        acc[product.category].lowStockCount += 1;
      }

      return acc;
    }, {});

    return Object.values(grouped).sort((left, right) => left.name.localeCompare(right.name));
  }, [products]);

  const resetSupplierForm = () => {
    setSupplierForm(EMPTY_SUPPLIER_FORM);
    setEditingSupplierId(null);
  };

  const resetStaffForm = () => {
    setStaffForm(EMPTY_STAFF_FORM);
    setEditingStaffId(null);
  };

  const handleRenameCategory = async () => {
    if (!selectedCategory || !renamedCategory.trim()) {
      Alert.alert('Validation Error', 'Choose a category and enter a new name');
      return;
    }

    const nextCategory = renamedCategory.trim();
    const impactedProducts = products.filter((product) => product.category === selectedCategory);

    if (impactedProducts.length === 0) {
      Alert.alert('Nothing to Update', 'No products found in this category.');
      return;
    }

    try {
      setSaving(true);
      await Promise.all(
        impactedProducts.map((product) =>
          productService.updateProduct(product.id, {
            name: product.name,
            sku: product.sku,
            price: product.price,
            category: nextCategory,
            minStockLevel: product.minStockLevel,
            supplierId: product.supplierId || null,
          })
        )
      );

      setSelectedCategory(null);
      setRenamedCategory('');
      await loadData();
      Alert.alert('Category Updated', `Moved ${impactedProducts.length} product(s) to ${nextCategory}.`);
    } catch (error: any) {
      Alert.alert('Update Failed', error?.message || 'Could not rename category');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = (categoryName: string) => {
    const impactedProducts = products.filter((product) => product.category === categoryName);

    Alert.alert(
      'Delete Category',
      impactedProducts.length > 0
        ? `Products in ${categoryName} will be moved to Uncategorized. Continue?`
        : `Delete ${categoryName}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setSaving(true);
              await Promise.all(
                impactedProducts.map((product) =>
                  productService.updateProduct(product.id, {
                    name: product.name,
                    sku: product.sku,
                    price: product.price,
                    category: 'Uncategorized',
                    minStockLevel: product.minStockLevel,
                    supplierId: product.supplierId || null,
                  })
                )
              );

              if (selectedCategory === categoryName) {
                setSelectedCategory(null);
                setRenamedCategory('');
              }

              await loadData();
              Alert.alert('Category Deleted', `${categoryName} has been removed from active product use.`);
            } catch (error: any) {
              Alert.alert('Delete Failed', error?.message || 'Could not delete category');
            } finally {
              setSaving(false);
            }
          },
        },
      ]
    );
  };

  const handleSaveSupplier = async () => {
    if (!supplierForm.name.trim() || !supplierForm.email.trim() || !supplierForm.phone.trim()) {
      Alert.alert('Validation Error', 'Name, email, and phone are required for suppliers.');
      return;
    }

    try {
      setSaving(true);
      const payload = buildSupplierPayload(supplierForm);

      if (editingSupplierId) {
        await supplierService.updateSupplier(editingSupplierId, payload);
      } else {
        await supplierService.createSupplier(payload);
      }

      resetSupplierForm();
      await loadData();
      Alert.alert('Success', `Supplier ${editingSupplierId ? 'updated' : 'created'} successfully.`);
    } catch (error: any) {
      Alert.alert('Save Failed', error?.message || 'Could not save supplier');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSupplier = (supplierId: string) => {
    Alert.alert('Delete Supplier', 'This supplier will be removed from active listings.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            setSaving(true);
            await supplierService.deleteSupplier(supplierId);
            if (editingSupplierId === supplierId) {
              resetSupplierForm();
            }
            await loadData();
          } catch (error: any) {
            Alert.alert('Delete Failed', error?.message || 'Could not delete supplier');
          } finally {
            setSaving(false);
          }
        },
      },
    ]);
  };

  const handleSaveStaff = async () => {
    if (!staffForm.name.trim() || !staffForm.email.trim()) {
      Alert.alert('Validation Error', 'Name and email are required for staff.');
      return;
    }

    if (!editingStaffId && !staffForm.password.trim()) {
      Alert.alert('Validation Error', 'Password is required when creating a new staff member.');
      return;
    }

    try {
      setSaving(true);

      if (editingStaffId) {
        await userService.updateUser(editingStaffId, {
          name: staffForm.name.trim(),
          role: staffForm.role,
        });
      } else {
        const payload: CreateUserPayload = {
          name: staffForm.name.trim(),
          email: staffForm.email.trim(),
          password: staffForm.password.trim(),
          role: staffForm.role,
        };
        await userService.createUser(payload);
      }

      resetStaffForm();
      await loadData();
      Alert.alert('Success', `Staff member ${editingStaffId ? 'updated' : 'created'} successfully.`);
    } catch (error: any) {
      Alert.alert('Save Failed', error?.message || 'Could not save staff member');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteStaff = (staffId: string) => {
    Alert.alert('Delete Staff Member', 'This account will be marked inactive.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            setSaving(true);
            await userService.deleteUser(staffId);
            if (editingStaffId === staffId) {
              resetStaffForm();
            }
            await loadData();
          } catch (error: any) {
            Alert.alert('Delete Failed', error?.message || 'Could not delete staff member');
          } finally {
            setSaving(false);
          }
        },
      },
    ]);
  };

  const renderSectionToggle = (section: ManagementSection, label: string) => {
    const active = activeSection === section;
    return (
      <TouchableOpacity
        key={section}
        style={[styles.toggleButton, active && styles.toggleButtonActive]}
        onPress={() => setActiveSection(section)}
      >
        <Text style={[styles.toggleText, active && styles.toggleTextActive]}>{label}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <ScreenWrapper>
      <Text style={styles.title}>Management</Text>
      <Text style={styles.subtitle}>Keep categories, suppliers, and staff records clean and synchronized with the backend.</Text>

      <View style={styles.toggleRow}>
        {renderSectionToggle('categories', 'Categories')}
        {renderSectionToggle('suppliers', 'Suppliers')}
        {renderSectionToggle('staff', 'Staff')}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {loading ? (
          <Card>
            <Text style={styles.emptyText}>Loading management data...</Text>
          </Card>
        ) : null}

        {!loading && activeSection === 'categories' ? (
          <>
            <Card style={styles.infoCard}>
              <Text style={styles.sectionTitle}>Category Controls</Text>
              <Text style={styles.helperText}>
                Categories are stored on products right now. Renaming or deleting a category updates the related product
                records in the database.
              </Text>
            </Card>

            {categories.map((category) => (
              <Card key={category.name} style={styles.itemCard}>
                <View style={styles.itemHeader}>
                  <View style={styles.itemTextWrap}>
                    <Text style={styles.itemTitle}>{category.name}</Text>
                    <Text style={styles.itemMeta}>
                      {category.productCount} products
                      {category.lowStockCount > 0 ? ` • ${category.lowStockCount} low stock` : ''}
                    </Text>
                  </View>
                  <View style={styles.actionRow}>
                    <Button
                      title="Edit"
                      variant="outline"
                      style={styles.actionButton}
                      onPress={() => {
                        setSelectedCategory(category.name);
                        setRenamedCategory(category.name);
                      }}
                    />
                    <Button
                      title="Delete"
                      variant="danger"
                      style={styles.actionButton}
                      onPress={() => handleDeleteCategory(category.name)}
                    />
                  </View>
                </View>
              </Card>
            ))}

            <Card>
              <Text style={styles.sectionTitle}>{selectedCategory ? `Rename ${selectedCategory}` : 'Select a Category to Edit'}</Text>
              <Input
                label="Category Name"
                value={renamedCategory}
                onChangeText={setRenamedCategory}
                editable={Boolean(selectedCategory)}
                placeholder="Choose a category above"
              />
              <Button title="Save Category" onPress={handleRenameCategory} loading={saving} />
            </Card>
          </>
        ) : null}

        {!loading && activeSection === 'suppliers' ? (
          <>
            {suppliers.map((supplier) => (
              <Card key={supplier.id} style={styles.itemCard}>
                <View style={styles.itemHeader}>
                  <View style={styles.itemTextWrap}>
                    <Text style={styles.itemTitle}>{supplier.name}</Text>
                    <Text style={styles.itemMeta}>{supplier.email}</Text>
                    <Text style={styles.itemSubtle}>{supplier.phone}</Text>
                    {supplier.address ? <Text style={styles.itemSubtle}>{supplier.address}</Text> : null}
                  </View>
                  <View style={styles.actionRow}>
                    <Button
                      title="Edit"
                      variant="outline"
                      style={styles.actionButton}
                      onPress={() => {
                        setEditingSupplierId(supplier.id);
                        setSupplierForm({
                          name: supplier.name,
                          email: supplier.email,
                          phone: supplier.phone,
                          contactPerson: supplier.contactPerson,
                          address: supplier.address,
                        });
                      }}
                    />
                    <Button
                      title="Delete"
                      variant="danger"
                      style={styles.actionButton}
                      onPress={() => handleDeleteSupplier(supplier.id)}
                    />
                  </View>
                </View>
              </Card>
            ))}

            <Card>
              <Text style={styles.sectionTitle}>{editingSupplierId ? 'Edit Supplier' : 'Add Supplier'}</Text>
              <Input label="Name" value={supplierForm.name} onChangeText={(value) => setSupplierForm((current) => ({ ...current, name: value }))} />
              <Input label="Email" value={supplierForm.email} onChangeText={(value) => setSupplierForm((current) => ({ ...current, email: value }))} />
              <Input label="Phone" value={supplierForm.phone} onChangeText={(value) => setSupplierForm((current) => ({ ...current, phone: value }))} />
              <Input
                label="Contact Person"
                value={supplierForm.contactPerson}
                onChangeText={(value) => setSupplierForm((current) => ({ ...current, contactPerson: value }))}
              />
              <Input
                label="Address"
                value={supplierForm.address}
                onChangeText={(value) => setSupplierForm((current) => ({ ...current, address: value }))}
              />
              <View style={styles.formButtonRow}>
                <Button title={editingSupplierId ? 'Update Supplier' : 'Create Supplier'} onPress={handleSaveSupplier} loading={saving} style={styles.flexButton} />
                <Button title="Clear" variant="outline" onPress={resetSupplierForm} style={styles.flexButton} />
              </View>
            </Card>
          </>
        ) : null}

        {!loading && activeSection === 'staff' ? (
          <>
            {staff.map((member) => (
              <Card key={member.id} style={styles.itemCard}>
                <View style={styles.itemHeader}>
                  <View style={styles.itemTextWrap}>
                    <Text style={styles.itemTitle}>{member.name}</Text>
                    <Text style={styles.itemMeta}>{member.email}</Text>
                    <Text style={styles.itemSubtle}>{member.role.toUpperCase()}</Text>
                  </View>
                  <View style={styles.actionRow}>
                    <Button
                      title="Edit"
                      variant="outline"
                      style={styles.actionButton}
                      onPress={() => {
                        setEditingStaffId(member.id);
                        setStaffForm({
                          name: member.name,
                          email: member.email,
                          password: '',
                          role: member.role,
                        });
                      }}
                    />
                    <Button
                      title="Delete"
                      variant="danger"
                      style={styles.actionButton}
                      onPress={() => handleDeleteStaff(member.id)}
                    />
                  </View>
                </View>
              </Card>
            ))}

            <Card>
              <Text style={styles.sectionTitle}>{editingStaffId ? 'Edit Staff Member' : 'Add Staff Member'}</Text>
              <Input label="Name" value={staffForm.name} onChangeText={(value) => setStaffForm((current) => ({ ...current, name: value }))} />
              <Input
                label="Email"
                value={staffForm.email}
                editable={!editingStaffId}
                onChangeText={(value) => setStaffForm((current) => ({ ...current, email: value }))}
              />
              {!editingStaffId ? (
                <Input
                  label="Password"
                  value={staffForm.password}
                  secureTextEntry
                  onChangeText={(value) => setStaffForm((current) => ({ ...current, password: value }))}
                />
              ) : null}
              <Text style={styles.inputLabel}>Role</Text>
              <View style={styles.roleRow}>
                {(['staff', 'manager'] as Role[]).map((role) => (
                  <TouchableOpacity
                    key={role}
                    style={[styles.rolePill, staffForm.role === role && styles.rolePillActive]}
                    onPress={() => setStaffForm((current) => ({ ...current, role }))}
                  >
                    <Text style={[styles.roleText, staffForm.role === role && styles.roleTextActive]}>{role.toUpperCase()}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <View style={styles.formButtonRow}>
                <Button title={editingStaffId ? 'Update Staff' : 'Create Staff'} onPress={handleSaveStaff} loading={saving} style={styles.flexButton} />
                <Button title="Clear" variant="outline" onPress={resetStaffForm} style={styles.flexButton} />
              </View>
            </Card>
          </>
        ) : null}
      </ScrollView>
    </ScreenWrapper>
  );
};

const styles = StyleSheet.create({
  title: {
    fontSize: theme.typography.h2.fontSize,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  subtitle: {
    marginTop: theme.spacing.xs,
    marginBottom: theme.spacing.m,
    color: theme.colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  toggleRow: {
    flexDirection: 'row',
    marginBottom: theme.spacing.m,
    backgroundColor: '#EAF0F6',
    borderRadius: theme.borderRadius.l,
    padding: 4,
  },
  toggleButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: theme.borderRadius.m,
    alignItems: 'center',
  },
  toggleButtonActive: {
    backgroundColor: theme.colors.primary,
  },
  toggleText: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  toggleTextActive: {
    color: theme.colors.white,
  },
  infoCard: {
    backgroundColor: '#F3F8FC',
  },
  sectionTitle: {
    fontSize: theme.typography.h3.fontSize,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: theme.spacing.s,
  },
  helperText: {
    fontSize: 14,
    lineHeight: 21,
    color: theme.colors.textSecondary,
  },
  itemCard: {
    marginBottom: theme.spacing.s,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  itemTextWrap: {
    flex: 1,
    paddingRight: theme.spacing.m,
  },
  itemTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.text,
  },
  itemMeta: {
    marginTop: 4,
    fontSize: 14,
    color: theme.colors.primary,
  },
  itemSubtle: {
    marginTop: 2,
    fontSize: 13,
    color: theme.colors.textSecondary,
  },
  actionRow: {
    width: 112,
  },
  actionButton: {
    marginBottom: theme.spacing.s,
    paddingVertical: 10,
  },
  formButtonRow: {
    flexDirection: 'row',
    gap: theme.spacing.s,
    marginTop: theme.spacing.s,
  },
  flexButton: {
    flex: 1,
  },
  inputLabel: {
    marginBottom: theme.spacing.s,
    color: theme.colors.text,
    fontSize: 14,
    fontWeight: '600',
  },
  roleRow: {
    flexDirection: 'row',
    gap: theme.spacing.s,
    marginBottom: theme.spacing.m,
  },
  rolePill: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.m,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
  },
  rolePillActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  roleText: {
    color: theme.colors.primary,
    fontWeight: '700',
    fontSize: 13,
  },
  roleTextActive: {
    color: theme.colors.white,
  },
  emptyText: {
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
});
