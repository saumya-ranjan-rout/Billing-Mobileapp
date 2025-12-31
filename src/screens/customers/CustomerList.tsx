// import React, { useEffect, useState } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   FlatList,
//   TouchableOpacity,
//   StyleSheet,
//   ActivityIndicator,
//   ScrollView,
// } from 'react-native';
// import { useApi } from '../../hooks/useApi';
// import Toast from "react-native-toast-message";
// import PaymentModal from './PaymentModal';
// import PaymentHistoryModal from './PaymentHistoryModal';
// import { Customer } from '../../types';

// const CustomerList = ({ onEditCustomer, refreshTrigger }: any) => {
//   const [customers, setCustomers] = useState<Customer[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [paymentModal, setPaymentModal] = useState<{ open: boolean; customer: Customer | null }>({ open: false, customer: null });
//   const [historyModal, setHistoryModal] = useState<{ open: boolean; customer: Customer | null }>({ open: false, customer: null });
//   const [filters, setFilters] = useState({ name: '', email: '', phone: '' });

//   const { get, del } = useApi<any>();

//   const fetchCustomers = async () => {
//     setLoading(true);
//     try {
//       const response = await get('/customers');
//       setCustomers(response.data);
//     } catch (err) {
//       Toast.show({ type: 'error', text1: 'Failed to load customers' });
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchCustomers();
//   }, [refreshTrigger]);

//   const handleDelete = async (id: string) => {
//     try {
//       await del(`/customers/${id}`);
//       Toast.show({ type: 'success', text1: 'Customer deleted successfully 🗑️' });
//       fetchCustomers();
//     } catch (err) {
//       Toast.show({ type: 'error', text1: 'Failed to delete customer ❌' });
//     }
//   };

//   const renderHeader = () => (
//     <View style={styles.row}>
//       <Text style={[styles.cell, styles.header]}>Name</Text>
//       <Text style={[styles.cell, styles.header]}>Phone</Text>
//       <Text style={[styles.cell, styles.header]}>Joined</Text>
//       <Text style={[styles.cell, styles.header]}>Total Due</Text>
//       <Text style={[styles.cell, styles.header]}>Total Paid</Text>
//       <Text style={[styles.cell, styles.header]}>Balance</Text>
//       <Text style={[styles.cell, styles.header]}>Status</Text>
//       <Text style={[styles.cell, styles.header]}>Actions</Text>
//     </View>
//   );

//   const renderItem = ({ item }: { item: Customer }) => (
//     <View style={styles.row}>
//       <View style={[styles.cell, { flexDirection: 'row', alignItems: 'center' }]}>
//         <View style={styles.avatar}>
//           <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
//         </View>
//         <View>
//           <Text style={styles.name}>{item.name}</Text>
//           <Text style={styles.email}>{item.email}</Text>
//         </View>
//       </View>
//       <Text style={styles.cell}>{item.phone}</Text>
//       <Text style={styles.cell}>{new Date(item.createdAt).toLocaleDateString()}</Text>
//       <Text style={styles.cell}>{item.totalDue}</Text>
//       <Text style={styles.cell}>{item.totalPaid}</Text>
//       <Text style={styles.cell}>{item.balance}</Text>
//       <Text style={[styles.cell, item.paymentStatus === 'completed' ? styles.paid : item.paymentStatus === 'partial' ? styles.partial : styles.unpaid]}>
//         {item.paymentStatus === 'completed' ? 'Paid' : item.paymentStatus === 'partial' ? 'Partial' : 'Unpaid'}
//       </Text>
//       <View style={[styles.cell, styles.actionButtons]}>
//         <TouchableOpacity style={[styles.button, styles.editButton]} onPress={() => onEditCustomer(item)}>
//           <Text style={styles.buttonText}>Edit</Text>
//         </TouchableOpacity>
//         <TouchableOpacity style={[styles.button, styles.deleteButton]} onPress={() => handleDelete(item.id)}>
//           <Text style={styles.buttonText}>Delete</Text>
//         </TouchableOpacity>
//         <TouchableOpacity style={[styles.button, styles.payButton]} onPress={() => setPaymentModal({ open: true, customer: item })}>
//           <Text style={styles.buttonText}>Pay</Text>
//         </TouchableOpacity>
//       </View>
//     </View>
//   );

//   if (loading) return <ActivityIndicator size="large" style={{ marginTop: 50 }} />;

//   return (
//     <ScrollView horizontal>
//       <View>
//         {renderHeader()}
//         <FlatList
//           data={customers}
//           keyExtractor={(item) => item.id}
//           renderItem={renderItem}
//         />

//        {paymentModal.open && (
//   <PaymentModal
//     customer={paymentModal.customer}
//     visible={paymentModal.open}
//     onClose={() => setPaymentModal({ open: false, customer: null })}
//     onSuccess={() => {
//       fetchCustomers();
//       setPaymentModal({ open: false, customer: null });
//     }}
//   />
// )}


//         {historyModal.open && (
//   <PaymentHistoryModal
//     customer={historyModal.customer}
//     visible={historyModal.open}
//     onClose={() => setHistoryModal({ open: false, customer: null })}
//   />
// )}
//       </View>
//     </ScrollView>
//   );
// };

// const styles = StyleSheet.create({
//   row: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#eee', paddingVertical: 8, minWidth: 900 },
//   cell: { flex: 1, paddingHorizontal: 6 },
//   header: { fontWeight: 'bold' },
//   avatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'blue', justifyContent: 'center', alignItems: 'center', marginRight: 6 },
//   avatarText: { color: 'white', fontWeight: 'bold' },
//   name: { fontWeight: 'bold' },
//   email: { color: '#555', fontSize: 12 },
//   paid: { color: '#065f46', backgroundColor: '#d1fae5', textAlign: 'center', borderRadius: 4, paddingHorizontal: 4 },
//   partial: { color: '#92400e', backgroundColor: '#fef3c7', textAlign: 'center', borderRadius: 4, paddingHorizontal: 4 },
//   unpaid: { color: '#991b1b', backgroundColor: '#fee2e2', textAlign: 'center', borderRadius: 4, paddingHorizontal: 4 },
//   actionButtons: { flexDirection: 'row', flexWrap: 'wrap' },
//   button: { paddingHorizontal: 6, paddingVertical: 4, borderRadius: 4, marginRight: 4, marginBottom: 4 },
//   editButton: { backgroundColor: '#3b82f6' },
//   deleteButton: { backgroundColor: '#ef4444' },
//   payButton: { backgroundColor: '#8b5cf6' },
//   buttonText: { color: '#fff', fontWeight: 'bold', fontSize: 12 },
// });

// export default CustomerList;



import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useApi } from '../../hooks/useApi';
import Toast from "react-native-toast-message";
import PaymentModal from './PaymentModal';
import PaymentHistoryModal from './PaymentHistoryModal';
import { Customer } from '../../types';

const CustomerList = ({ onEditCustomer, refreshTrigger }: any) => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [paymentModal, setPaymentModal] = useState<{ open: boolean; customer: Customer | null }>({ open: false, customer: null });
  const [historyModal, setHistoryModal] = useState<{ open: boolean; customer: Customer | null }>({ open: false, customer: null });
  const [filters, setFilters] = useState({ 
    name: '', 
    email: '', 
    phone: '', 
    status: 'all',
    dateFrom: '',
    dateTo: ''
  });

  const { get, del } = useApi<any>();

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const response = await get('/customers');
      setCustomers(response.data);
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Failed to load customers' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [refreshTrigger]);

  const handleDelete = async (id: string) => {
    try {
      await del(`/customers/${id}`);
      Toast.show({ type: 'success', text1: 'Customer deleted successfully 🗑️' });
      fetchCustomers();
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Failed to delete customer ❌' });
    }
  };

  const filteredCustomers = customers.filter(customer => {
    const matchesName = customer.name.toLowerCase().includes(filters.name.toLowerCase());
    const matchesEmail = customer.email.toLowerCase().includes(filters.email.toLowerCase());
    const matchesPhone = (customer.phone || '').toLowerCase().includes(filters.phone.toLowerCase());
    const matchesStatus = filters.status === 'all' || customer.paymentStatus === filters.status;
    
    return matchesName && matchesEmail && matchesPhone && matchesStatus;
  });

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
        <Text style={styles.pickerLabel}>All Status</Text>
        {/* You can replace this with a proper Picker component */}
      </View>
      <TextInput
        style={styles.filterInput}
        placeholder="dd-mm-yyyy"
        value={filters.dateFrom}
        onChangeText={(text) => setFilters({ ...filters, dateFrom: text })}
      />
      <TextInput
        style={styles.filterInput}
        placeholder="dd-mm-yyyy"
        value={filters.dateTo}
        onChangeText={(text) => setFilters({ ...filters, dateTo: text })}
      />
    </View>
  );

  const renderHeader = () => (
    <View style={styles.tableHeader}>
      <Text style={[styles.headerCell, styles.nameColumn]}>Name</Text>
      <Text style={[styles.headerCell, styles.phoneColumn]}>Phone</Text>
      <Text style={[styles.headerCell, styles.dateColumn]}>Joined</Text>
      <Text style={[styles.headerCell, styles.numberColumn]}>Total Due</Text>
      <Text style={[styles.headerCell, styles.numberColumn]}>Total Paid</Text>
      <Text style={[styles.headerCell, styles.numberColumn]}>Balance</Text>
      <Text style={[styles.headerCell, styles.statusColumn]}>Status</Text>
      <Text style={[styles.headerCell, styles.actionsColumnHeader]}>Actions</Text>
    </View>
  );

  const renderItem = ({ item }: { item: Customer }) => (
    <View style={styles.tableRow}>
      <View style={styles.nameColumn}>
        <View style={[styles.avatar, { backgroundColor: getAvatarColor(item.name) }]}>
          <Text style={styles.avatarText}>{item.name.charAt(0).toUpperCase()}</Text>
        </View>
        <View style={styles.nameContainer}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.email}>{item.email}</Text>
        </View>
      </View>
      <Text style={[styles.cell, styles.phoneColumn]}>{item.phone || '-'}</Text>
      <Text style={[styles.cell, styles.dateColumn]}>
        {new Date(item.createdAt).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })}
      </Text>
      <Text style={[styles.cell, styles.numberColumn]}>{item.totalDue}</Text>
      <Text style={[styles.cell, styles.numberColumn]}>{item.totalPaid}</Text>
      <Text style={[styles.cell, styles.numberColumn]}>{item.balance}</Text>
      <View style={[ styles.statusColumn]}>
        <View style={[
          styles.statusBadge,
          item.paymentStatus === 'completed' ? styles.paidBadge : 
          item.paymentStatus === 'partial' ? styles.partialBadge : 
          styles.unpaidBadge
        ]}>
          <Text style={[
            styles.statusText,
            item.paymentStatus === 'completed' ? styles.paidText : 
            item.paymentStatus === 'partial' ? styles.partialText : 
            styles.unpaidText
          ]}>
            {item.paymentStatus === 'completed' ? 'Paid' : 
             item.paymentStatus === 'partial' ? 'Partial' : 
             'Unpaid'}
          </Text>
        </View>
      </View>
      <View style={styles.actionsColumn}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.editButton]} 
          onPress={() => onEditCustomer(item)}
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
          onPress={() => setPaymentModal({ open: true, customer: item })}
        >
          <Text style={styles.buttonText}>Pay</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.historyButton]} 
          onPress={() => setHistoryModal({ open: true, customer: item })}
        >
          <Text style={styles.buttonText}>History</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const getAvatarColor = (name: string) => {
    const colors = ['#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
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
            data={filteredCustomers}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            ListEmptyComponent={
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyText}>No customers found</Text>
              </View>
            }
          />
        </View>
      </ScrollView>

      {paymentModal.open && (
        <PaymentModal
          customer={paymentModal.customer}
          visible={paymentModal.open}
          onClose={() => setPaymentModal({ open: false, customer: null })}
          onSuccess={() => {
            fetchCustomers();
            setPaymentModal({ open: false, customer: null });
          }}
        />
      )}

      {historyModal.open && (
        <PaymentHistoryModal
          customer={historyModal.customer}
          visible={historyModal.open}
          onClose={() => setHistoryModal({ open: false, customer: null })}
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
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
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
    minWidth: 1200,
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
    width: 250,
    flexDirection: 'row',
    alignItems: 'center',
  },
  phoneColumn: {
    width: 140,
  },
  dateColumn: {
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
  actionsColumn: {
    width: 340,
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  actionsColumnHeader: {
    width: 340,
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
  email: {
    fontSize: 12,
    color: '#6b7280',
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
  paidBadge: {
    backgroundColor: '#d1fae5',
  },
  paidText: {
    color: '#065f46',
  },
  partialBadge: {
    backgroundColor: '#fef3c7',
  },
  partialText: {
    color: '#92400e',
  },
  unpaidBadge: {
    backgroundColor: '#fee2e2',
  },
  unpaidText: {
    color: '#991b1b',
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
});

export default CustomerList;
