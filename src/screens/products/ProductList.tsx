import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Toast from 'react-native-toast-message';
import { useApi } from '../../hooks/useApi';
import { Product, Category, PaginatedResponse } from '../../types';

interface Props {
  onEditProduct: (product: Product) => void;
}

const ProductList: React.FC<Props> = ({ onEditProduct }) => {
  const { get, del } = useApi<PaginatedResponse<Product>>();

  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState({
    categoryId: '',
    type: '',
    stockStatus: '',
    isActive: '',
  });

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  /* ---------------- Fetch Products ---------------- */
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...(filters.categoryId && { categoryId: filters.categoryId }),
        ...(filters.type && { type: filters.type }),
        ...(filters.stockStatus && { stockStatus: filters.stockStatus }),
        ...(filters.isActive && { isActive: filters.isActive }),
      });

      const response = await get(`/products?${queryParams}`);
      setProducts(response.data);
      setPagination(response.pagination);
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: error?.message || 'Failed to load products',
      });
    } finally {
      setLoading(false);
    }
  }, [get, pagination.page, pagination.limit, filters]);

  /* ---------------- Fetch Categories ---------------- */
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await get('/products/categories?limit=100');
        setCategories(response.data);
      } catch {
        console.log('Failed to fetch categories');
      }
    };
    fetchCategories();
  }, [get]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  /* ---------------- Filter Change ---------------- */
  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value === 'all' ? '' : value,
    }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  /* ---------------- Delete ---------------- */
  const handleDelete = async (id: string) => {
    try {
      await del(`/products/${id}`);
      Toast.show({ type: 'success', text1: 'Product deleted 🗑️' });
      fetchProducts();
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: error?.message || 'Delete failed ❌',
      });
    }
  };

  /* ---------------- Render Row ---------------- */
  const renderItem = ({ item }: { item: Product }) => (
    <View style={styles.row}>
      <View style={styles.colName}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.subText}>{item.sku}</Text>
      </View>

      <Text style={styles.col}>{item.category?.name || '-'}</Text>
      <Text style={styles.col}>{item.type}</Text>

      <View style={styles.col}>
        <Text>{item.stockStatus}</Text>
        {item.type === 'goods' && (
          <Text style={styles.subText}>
            {item.stockQuantity} {item.unit || 'units'}
          </Text>
        )}
      </View>

      <Text style={styles.col}>₹{item.sellingPrice}</Text>

      <View
        style={[
          styles.badge,
          item.isActive ? styles.activeBadge : styles.inactiveBadge,
        ]}
      >
        <Text style={styles.badgeText}>
          {item.isActive ? 'Active' : 'Inactive'}
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={() => onEditProduct(item)}
        >
          <Text style={styles.btnText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={() => handleDelete(item.id)}
        >
          <Text style={styles.btnText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* ---------------- Filters ---------------- */}
      <View style={styles.filters}>
        <Picker
          selectedValue={filters.categoryId || 'all'}
          onValueChange={(v) => handleFilterChange('categoryId', v)}
        >
          <Picker.Item label="All Categories" value="all" />
          {categories.map(cat => (
            <Picker.Item key={cat.id} label={cat.name} value={cat.id} />
          ))}
        </Picker>

        <Picker
          selectedValue={filters.type || 'all'}
          onValueChange={(v) => handleFilterChange('type', v)}
        >
          <Picker.Item label="All Types" value="all" />
          <Picker.Item label="Goods" value="goods" />
          <Picker.Item label="Service" value="service" />
          <Picker.Item label="Digital" value="digital" />
        </Picker>

        <Picker
          selectedValue={filters.stockStatus || 'all'}
          onValueChange={(v) =>
            handleFilterChange('stockStatus', v)
          }
        >
          <Picker.Item label="All Stock" value="all" />
          <Picker.Item label="In Stock" value="in_stock" />
          <Picker.Item label="Low Stock" value="low_stock" />
          <Picker.Item label="Out of Stock" value="out_of_stock" />
        </Picker>

        <Picker
          selectedValue={filters.isActive || 'all'}
          onValueChange={(v) =>
            handleFilterChange('isActive', v)
          }
        >
          <Picker.Item label="All Status" value="all" />
          <Picker.Item label="Active" value="true" />
          <Picker.Item label="Inactive" value="false" />
        </Picker>
      </View>

      {/* ---------------- Table ---------------- */}
      <ScrollView horizontal showsHorizontalScrollIndicator>
        <View style={{ minWidth: 900 }}>
          {/* Header */}
          <View style={styles.headerRow}>
            <Text style={[styles.headerText, styles.colName]}>
              Product
            </Text>
            <Text style={[styles.headerText, styles.col]}>
              Category
            </Text>
            <Text style={[styles.headerText, styles.col]}>
              Type
            </Text>
            <Text style={[styles.headerText, styles.col]}>
              Stock
            </Text>
            <Text style={[styles.headerText, styles.col]}>
              Price
            </Text>
            <Text style={[styles.headerText, styles.col]}>
              Status
            </Text>
            <Text style={[styles.headerText, styles.actions]}>
              Actions
            </Text>
          </View>

          {/* Body */}
          <FlatList
            data={products}
            keyExtractor={(item) => item.id}
            renderItem={renderItem}
            ListEmptyComponent={
              <Text style={styles.empty}>
                No products found
              </Text>
            }
          />
        </View>
      </ScrollView>

      {/* ---------------- Pagination ---------------- */}
      {pagination.pages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity
            disabled={pagination.page === 1}
            onPress={() =>
              setPagination(p => ({ ...p, page: p.page - 1 }))
            }
          >
            <Text>Prev</Text>
          </TouchableOpacity>

          <Text>
            {pagination.page} / {pagination.pages}
          </Text>

          <TouchableOpacity
            disabled={pagination.page === pagination.pages}
            onPress={() =>
              setPagination(p => ({ ...p, page: p.page + 1 }))
            }
          >
            <Text>Next</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default ProductList;

/* ---------------- Styles ---------------- */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },

  loader: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  filters: {
    backgroundColor: '#fff',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },

  headerRow: {
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#f3f4f6',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },

  headerText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#374151',
    textTransform: 'uppercase',
  },

  row: {
    flexDirection: 'row',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    backgroundColor: '#fff',
    alignItems: 'center',
  },

  colName: { width: 200 },
  col: { width: 120 },

  name: { fontWeight: '600', fontSize: 14, color: '#111827' },
  subText: { fontSize: 12, color: '#6b7280' },

  badge: {
    width: 90,
    paddingVertical: 4,
    borderRadius: 12,
    alignItems: 'center',
  },
  badgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  activeBadge: { backgroundColor: '#22c55e' },
  inactiveBadge: { backgroundColor: '#ef4444' },

  actions: { width: 150, flexDirection: 'row', gap: 8 },
  editBtn: { backgroundColor: '#2563eb', padding: 6, borderRadius: 6 },
  deleteBtn: { backgroundColor: '#dc2626', padding: 6, borderRadius: 6 },
  btnText: { color: '#fff', fontSize: 12 },

  empty: { textAlign: 'center', marginTop: 40, color: '#9ca3af' },

  pagination: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    backgroundColor: '#fff',
  },
});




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
// import Toast from 'react-native-toast-message';
// import { Product } from '../../types';

// const ProductList = ({ onEditProduct, refreshTrigger }: any) => {
//   const [products, setProducts] = useState<Product[]>([]);
//   const [loading, setLoading] = useState(true);

//   const [filters, setFilters] = useState({
//     name: '',
//     sku: '',
//     type: 'all',
//     stockStatus: 'all',
//     isActive: 'all',
//   });

//   const { get, del } = useApi<any>();

//   const fetchProducts = async () => {
//     setLoading(true);
//     try {
//       const response = await get('/products');
//       setProducts(response.data);
//     } catch (err) {
//       Toast.show({ type: 'error', text1: 'Failed to load products' });
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchProducts();
//   }, [refreshTrigger]);

//   const handleDelete = async (id: string) => {
//     try {
//       await del(`/products/${id}`);
//       Toast.show({ type: 'success', text1: 'Product deleted successfully 🗑️' });
//       fetchProducts();
//     } catch (err) {
//       Toast.show({ type: 'error', text1: 'Failed to delete product ❌' });
//     }
//   };

//   const filteredProducts = products.filter(product => {
//     const matchesName = product.name
//       .toLowerCase()
//       .includes(filters.name.toLowerCase());
//     const matchesSku = (product.sku || '')
//       .toLowerCase()
//       .includes(filters.sku.toLowerCase());
//     const matchesType =
//       filters.type === 'all' || product.type === filters.type;
//     const matchesStock =
//       filters.stockStatus === 'all' ||
//       product.stockStatus === filters.stockStatus;
//     const matchesActive =
//       filters.isActive === 'all' ||
//       String(product.isActive) === filters.isActive;

//     return (
//       matchesName &&
//       matchesSku &&
//       matchesType &&
//       matchesStock &&
//       matchesActive
//     );
//   });

//   const renderFilters = () => (
//     <View style={styles.filterContainer}>
//       <TextInput
//         style={styles.filterInput}
//         placeholder="Product name"
//         value={filters.name}
//         onChangeText={(text) => setFilters({ ...filters, name: text })}
//       />
//       <TextInput
//         style={styles.filterInput}
//         placeholder="SKU"
//         value={filters.sku}
//         onChangeText={(text) => setFilters({ ...filters, sku: text })}
//       />
//       <View style={styles.filterInput}>
//         <Text style={styles.pickerLabel}>All Types</Text>
//       </View>
//       <View style={styles.filterInput}>
//         <Text style={styles.pickerLabel}>All Stock</Text>
//       </View>
//       <View style={styles.filterInput}>
//         <Text style={styles.pickerLabel}>All Status</Text>
//       </View>
//     </View>
//   );

//   const renderHeader = () => (
//     <View style={styles.tableHeader}>
//       <Text style={[styles.headerCell, styles.nameColumn]}>Product</Text>
//       <Text style={[styles.headerCell, styles.categoryColumn]}>Category</Text>
//       <Text style={[styles.headerCell, styles.typeColumn]}>Type</Text>
//       <Text style={[styles.headerCell, styles.stockColumn]}>Stock</Text>
//       <Text style={[styles.headerCell, styles.priceColumn]}>Price</Text>
//       <Text style={[styles.headerCell, styles.statusColumn]}>Status</Text>
//       <Text style={[styles.headerCell, styles.actionsColumnHeader]}>
//         Actions
//       </Text>
//     </View>
//   );

//   const renderItem = ({ item }: { item: Product }) => (
//     <View style={styles.tableRow}>
//       <View style={styles.nameColumn}>
//         <Text style={styles.name}>{item.name}</Text>
//         <Text style={styles.subText}>{item.sku}</Text>
//       </View>

//       <Text style={[styles.cell, styles.categoryColumn]}>
//         {item.category?.name || '-'}
//       </Text>

//       <Text style={[styles.cell, styles.typeColumn]}>
//         {item.type}
//       </Text>

//       <View style={styles.stockColumn}>
//         <Text style={styles.cell}>{item.stockStatus}</Text>
//         {item.type === 'goods' && (
//           <Text style={styles.subText}>
//             {item.stockQuantity} {item.unit || 'units'}
//           </Text>
//         )}
//       </View>

//       <Text style={[styles.cell, styles.priceColumn]}>
//         ₹{item.sellingPrice}
//       </Text>

//       <View style={styles.statusColumn}>
//         <View
//           style={[
//             styles.statusBadge,
//             item.isActive ? styles.activeBadge : styles.inactiveBadge,
//           ]}
//         >
//           <Text
//             style={[
//               styles.statusText,
//               item.isActive ? styles.activeText : styles.inactiveText,
//             ]}
//           >
//             {item.isActive ? 'Active' : 'Inactive'}
//           </Text>
//         </View>
//       </View>

//       <View style={styles.actionsColumn}>
//         <TouchableOpacity
//           style={[styles.actionButton, styles.editButton]}
//           onPress={() => onEditProduct(item)}
//         >
//           <Text style={styles.buttonText}>Edit</Text>
//         </TouchableOpacity>
//         <TouchableOpacity
//           style={[styles.actionButton, styles.deleteButton]}
//           onPress={() => handleDelete(item.id)}
//         >
//           <Text style={styles.buttonText}>Delete</Text>
//         </TouchableOpacity>
//       </View>
//     </View>
//   );

//   if (loading) {
//     return (
//       <View style={styles.loadingContainer}>
//         <ActivityIndicator size="large" color="#3b82f6" />
//       </View>
//     );
//   }

//   return (
//     <View style={styles.container}>
//       {renderFilters()}
//       <ScrollView horizontal showsHorizontalScrollIndicator>
//         <View style={styles.tableContainer}>
//           {renderHeader()}
//           <FlatList
//             data={filteredProducts}
//             keyExtractor={(item) => item.id}
//             renderItem={renderItem}
//             ListEmptyComponent={
//               <View style={styles.emptyContainer}>
//                 <Text style={styles.emptyText}>No products found</Text>
//               </View>
//             }
//           />
//         </View>
//       </ScrollView>
//     </View>
//   );
// };




// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#f9fafb',
//   },

//   loadingContainer: {
//     flex: 1,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },

//   /* ---------------- Filters ---------------- */
//   filterContainer: {
//     flexDirection: 'row',
//     padding: 16,
//     backgroundColor: '#fff',
//     borderBottomWidth: 1,
//     borderBottomColor: '#e5e7eb',
//     gap: 12,
//     flexWrap: 'wrap',
//   },

//   filterInput: {
//     flex: 1,
//     minWidth: 150,
//     height: 40,
//     borderWidth: 1,
//     borderColor: '#d1d5db',
//     borderRadius: 6,
//     paddingHorizontal: 12,
//     backgroundColor: '#fff',
//     fontSize: 14,
//     justifyContent: 'center',
//   },

//   pickerLabel: {
//     color: '#6b7280',
//     fontSize: 14,
//     lineHeight: 40,
//   },

//   /* ---------------- Table ---------------- */
//   tableContainer: {
//     backgroundColor: '#fff',
//     minWidth: 1200,
//   },

//   tableHeader: {
//     flexDirection: 'row',
//     backgroundColor: '#f9fafb',
//     borderBottomWidth: 2,
//     borderBottomColor: '#e5e7eb',
//     paddingVertical: 12,
//     paddingHorizontal: 16,
//   },

//   headerCell: {
//     fontWeight: '600',
//     fontSize: 13,
//     color: '#374151',
//   },

//   tableRow: {
//     flexDirection: 'row',
//     borderBottomWidth: 1,
//     borderBottomColor: '#f3f4f6',
//     paddingVertical: 12,
//     paddingHorizontal: 16,
//     alignItems: 'center',
//     backgroundColor: '#fff',
//   },

//   cell: {
//     fontSize: 14,
//     color: '#1f2937',
//   },

//   /* ---------------- Columns ---------------- */
//   nameColumn: {
//     width: 240,
//   },

//   categoryColumn: {
//     width: 180,
//   },

//   typeColumn: {
//     width: 120,
//   },

//   stockColumn: {
//     width: 160,
//   },

//   priceColumn: {
//     width: 120,
//     textAlign: 'right',
//   },

//   statusColumn: {
//     width: 120,
//     alignItems: 'center',
//   },

//   actionsColumn: {
//     width: 200,
//     flexDirection: 'row',
//     gap: 6,
//   },

//   actionsColumnHeader: {
//     width: 200,
//   },

//   /* ---------------- Text ---------------- */
//   name: {
//     fontWeight: '600',
//     fontSize: 14,
//     color: '#111827',
//     marginBottom: 2,
//   },

//   subText: {
//     fontSize: 12,
//     color: '#6b7280',
//   },

//   /* ---------------- Status Badge ---------------- */
//   statusBadge: {
//     paddingHorizontal: 10,
//     paddingVertical: 4,
//     borderRadius: 12,
//     minWidth: 70,
//     alignItems: 'center',
//   },

//   statusText: {
//     fontSize: 12,
//     fontWeight: '600',
//   },

//   activeBadge: {
//     backgroundColor: '#d1fae5',
//   },

//   activeText: {
//     color: '#065f46',
//   },

//   inactiveBadge: {
//     backgroundColor: '#fee2e2',
//   },

//   inactiveText: {
//     color: '#991b1b',
//   },

//   /* ---------------- Buttons ---------------- */
//   actionButton: {
//     paddingHorizontal: 12,
//     paddingVertical: 6,
//     borderRadius: 6,
//     minWidth: 70,
//     alignItems: 'center',
//   },

//   editButton: {
//     backgroundColor: '#3b82f6',
//   },

//   deleteButton: {
//     backgroundColor: '#ef4444',
//   },

//   buttonText: {
//     color: '#fff',
//     fontWeight: '600',
//     fontSize: 13,
//   },

//   /* ---------------- Empty ---------------- */
//   emptyContainer: {
//     padding: 40,
//     alignItems: 'center',
//   },

//   emptyText: {
//     fontSize: 14,
//     color: '#9ca3af',
//   },
// });


// export default ProductList;