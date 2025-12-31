import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Alert,
} from 'react-native';
import { useApi } from '../../hooks/useApi';
import { Vendor, PaginatedResponse } from '../../types';
import Toast from 'react-native-toast-message';
import PaymentModal from './PaymentModal';
import PaymentHistoryModal from './PaymentHistoryModal';

interface VendorListProps {
  onEditVendor: (vendor: Vendor) => void;
  refreshTrigger?: number;
}

const VendorList: React.FC<VendorListProps> = ({ onEditVendor, refreshTrigger }) => {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentModal, setPaymentModal] = useState<{ open: boolean; vendor: Vendor | null }>({
    open: false,
    vendor: null
  });
  const [historyModal, setHistoryModal] = useState<{ open: boolean; vendor: Vendor | null }>({
    open: false,
    vendor: null
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [filters, setFilters] = useState({
    name: '',
    email: '',
    phone: '',
    status: '',
    joinedFrom: '',
    joinedTo: ''
  });

  const { get, del } = useApi<PaginatedResponse<Vendor>>();

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams({
        page: String(pagination.page),
        limit: String(pagination.limit),
        name: filters.name || '',
        email: filters.email || '',
        phone: filters.phone || '',
        status: filters.status || '',
        joinedFrom: filters.joinedFrom || '',
        joinedTo: filters.joinedTo || '',
      }).toString();
      
      const response = await get(`/vendors?${query}`);
      setVendors(response.data);
      setPagination(response.pagination);
    } catch (error: any) {
      console.error('Failed to fetch vendors:', error);
      Toast.show({ 
        type: 'error', 
        text1: error?.message || 'Failed to load vendors ❌' 
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, [filters, pagination.page, pagination.limit, refreshTrigger]);

  const handleDelete = async (id: string) => {
    Alert.alert(
      'Delete Vendor',
      'Are you sure you want to delete this vendor?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await del(`/vendors/${id}`);
              Toast.show({ 
                type: 'success', 
                text1: 'Vendor deleted successfully 🗑️' 
              });
              fetchVendors();
            } catch (error: any) {
              console.error('Delete failed:', error);
              Toast.show({ 
                type: 'error', 
                text1: error?.message || 'Failed to delete vendor ❌' 
              });
            }
          }
        }
      ]
    );
  };

  const handlePageChange = (newPage: number) => {
    setPagination((prev) => ({ ...prev, page: newPage }));
  };

  const getAvatarColor = (name: string) => {
    const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'completed':
        return { bg: '#d1fae5', text: '#065f46', label: 'Paid' };
      case 'partial':
        return { bg: '#fef3c7', text: '#92400e', label: 'Partial' };
      default:
        return { bg: '#fee2e2', text: '#991b1b', label: 'Unpaid' };
    }
  };

  const renderFilters = () => (
    <View style={styles.filterContainer}>
      <TextInput
        style={styles.filterInput}
        placeholder="Name"
        value={filters.name}
        onChangeText={(text) => setFilters({ ...filters, name: text })}
      />
      <TextInput
        style={styles.filterInput}
        placeholder="Email"
        value={filters.email}
        onChangeText={(text) => setFilters({ ...filters, email: text })}
      />
      <TextInput
        style={styles.filterInput}
        placeholder="Phone"
        value={filters.phone}
        onChangeText={(text) => setFilters({ ...filters, phone: text })}
      />
      <View style={styles.filterInput}>
        <Text style={styles.pickerLabel}>
          {filters.status ? (filters.status === 'completed' ? 'Paid' : filters.status === 'partial' ? 'Partial' : 'Unpaid') : 'All Status'}
        </Text>
      </View>
      <TextInput
        style={styles.filterInput}
        placeholder="From Date (YYYY-MM-DD)"
        value={filters.joinedFrom}
        onChangeText={(text) => setFilters({ ...filters, joinedFrom: text })}
      />
      <TextInput
        style={styles.filterInput}
        placeholder="To Date (YYYY-MM-DD)"
        value={filters.joinedTo}
        onChangeText={(text) => setFilters({ ...filters, joinedTo: text })}
      />
    </View>
  );

  const renderHeader = () => (
    <View style={styles.tableHeader}>
      <Text style={[styles.headerCell, styles.nameColumn]}>Name</Text>
      <Text style={[styles.headerCell, styles.emailColumn]}>Email</Text>
      <Text style={[styles.headerCell, styles.phoneColumn]}>Phone</Text>
      <Text style={[styles.headerCell, styles.numberColumn]}>Total Due</Text>
      <Text style={[styles.headerCell, styles.numberColumn]}>Total Paid</Text>
      <Text style={[styles.headerCell, styles.numberColumn]}>Balance</Text>
      <Text style={[styles.headerCell, styles.statusColumn]}>Status</Text>
      <Text style={[styles.headerCell, styles.dateColumn]}>Added On</Text>
      <Text style={[styles.headerCell, styles.actionsColumnHeader]}>Actions</Text>
    </View>
  );

  const renderItem = ({ item }: { item: Vendor }) => {
    const statusStyle = getStatusStyle(item.paymentStatus);
    
    return (
      <View style={styles.tableRow}>
        <TouchableOpacity 
          style={styles.nameColumn}
          onPress={() => setHistoryModal({ open: true, vendor: item })}
        >
          <View style={[styles.avatar, { backgroundColor: getAvatarColor(item.name) }]}>
            <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.nameContainer}>
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.type}>{item.type?.replace('_', ' ')}</Text>
          </View>
        </TouchableOpacity>

        <Text style={[styles.cell, styles.emailColumn]} numberOfLines={1}>
          {item.email}
        </Text>

        <Text style={[styles.cell, styles.phoneColumn]}>
          {item.phone || '-'}
        </Text>

        <Text style={[styles.cell, styles.numberColumn]}>
          {item.totalDue}
        </Text>

        <Text style={[styles.cell, styles.numberColumn]}>
          {item.totalPaid}
        </Text>

        <Text style={[styles.cell, styles.numberColumn]}>
          {item.balance}
        </Text>

        <View style={[styles.statusColumn]}>
          <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
            <Text style={[styles.statusText, { color: statusStyle.text }]}>
              {statusStyle.label}
            </Text>
          </View>
        </View>

        <Text style={[styles.cell, styles.dateColumn]}>
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>

        <View style={styles.actionsColumn}>
          <TouchableOpacity
            style={[styles.actionButton, styles.editButton]}
            onPress={() => onEditVendor(item)}
          >
            <Text style={styles.buttonText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton]}
            onPress={() => handleDelete(item.id)}
          >
            <Text style={styles.buttonText}>Delete</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.payButton]}
            onPress={() => setPaymentModal({ open: true, vendor: item })}
          >
            <Text style={styles.buttonText}>Pay</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.historyButton]}
            onPress={() => setHistoryModal({ open: true, vendor: item })}
          >
            <Text style={styles.buttonText}>History</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderPagination = () => {
    if (pagination.pages <= 1) return null;

    return (
      <View style={styles.paginationContainer}>
        <TouchableOpacity
          style={[styles.paginationButton, pagination.page === 1 && styles.paginationButtonDisabled]}
          onPress={() => handlePageChange(pagination.page - 1)}
          disabled={pagination.page === 1}
        >
          <Text style={styles.paginationButtonText}>Previous</Text>
        </TouchableOpacity>

        <Text style={styles.paginationText}>
          Page {pagination.page} of {pagination.pages}
        </Text>

        <TouchableOpacity
          style={[styles.paginationButton, pagination.page === pagination.pages && styles.paginationButtonDisabled]}
          onPress={() => handlePageChange(pagination.page + 1)}
          disabled={pagination.page === pagination.pages}
        >
          <Text style={styles.paginationButtonText}>Next</Text>
        </TouchableOpacity>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>Loading vendors...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {renderFilters()}
      
      <ScrollView horizontal showsHorizontalScrollIndicator={true}>
        <View style={styles.tableContainer}>
          {renderHeader()}
          <FlatList
            data={vendors}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No vendors found</Text>
              </View>
            }
          />
        </View>
      </ScrollView>

      {renderPagination()}

      {paymentModal.open && (
        <PaymentModal
          vendor={paymentModal.vendor}
          visible={paymentModal.open}
          onClose={() => setPaymentModal({ open: false, vendor: null })}
          onSuccess={() => {
            fetchVendors();
            setPaymentModal({ open: false, vendor: null });
          }}
        />
      )}

      {historyModal.open && (
        <PaymentHistoryModal
          vendor={historyModal.vendor}
          visible={historyModal.open}
          onClose={() => setHistoryModal({ open: false, vendor: null })}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: '#6b7280',
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#f9fafb',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    gap: 12,
    flexWrap: 'wrap',
  },
  filterInput: {
    flex: 1,
    minWidth: 150,
    height: 40,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 6,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    fontSize: 14,
  },
  pickerLabel: {
    color: '#6b7280',
    fontSize: 14,
    lineHeight: 40,
  },
  tableContainer: {
    backgroundColor: '#fff',
    minWidth: 1400,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f9fafb',
    borderBottomWidth: 2,
    borderBottomColor: '#e5e7eb',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  headerCell: {
    fontWeight: '600',
    fontSize: 13,
    color: '#374151',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    paddingVertical: 12,
    paddingHorizontal: 16,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  cell: {
    fontSize: 14,
    color: '#1f2937',
  },
  nameColumn: {
    width: 220,
    flexDirection: 'row',
    alignItems: 'center',
  },
  emailColumn: {
    width: 180,
  },
  phoneColumn: {
    width: 120,
  },
  numberColumn: {
    width: 100,
    textAlign: 'right',
  },
  statusColumn: {
    width: 100,
    alignItems: 'center',
  },
  dateColumn: {
    width: 120,
  },
  actionsColumn: {
    width: 360,
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  actionsColumnHeader: {
    width: 360,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  nameContainer: {
    flex: 1,
  },
  name: {
    fontWeight: '600',
    fontSize: 14,
    color: '#111827',
    marginBottom: 2,
  },
  type: {
    fontSize: 12,
    color: '#6b7280',
    textTransform: 'capitalize',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    minWidth: 70,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    minWidth: 70,
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: '#3b82f6',
  },
  deleteButton: {
    backgroundColor: '#ef4444',
  },
  payButton: {
    backgroundColor: '#8b5cf6',
  },
  historyButton: {
    backgroundColor: '#10b981',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 13,
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#9ca3af',
  },
  paginationContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    gap: 16,
  },
  paginationButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  paginationButtonDisabled: {
    backgroundColor: '#d1d5db',
  },
  paginationButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  paginationText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
});

export default VendorList;