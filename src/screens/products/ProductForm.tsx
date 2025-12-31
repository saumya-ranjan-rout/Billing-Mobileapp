import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Picker } from '@react-native-picker/picker';
import Toast from 'react-native-toast-message';
import { useApi } from '../../hooks/useApi';
import { Product, Category } from '../../types';

/* ================= SCHEMA ================= */

const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  description: z.string().optional(),

  type: z.union([
    z.literal(''),
    z.enum(['goods', 'service', 'digital']),
  ]).refine(v => v !== '', { message: 'Product type is required' }),

  sku: z.string().optional(),
  hsnCode: z.string().optional(),

  costPrice: z.string().min(1, 'Cost price required'),
  sellingPrice: z.string().min(1, 'Selling price required'),
  taxRate: z.string().optional(),

  stockQuantity: z.string().optional(),
  lowStockThreshold: z.string().optional(),
  unit: z.string().optional(),

  categoryId: z.string().optional(),
  categoryName: z.string().optional(),

  isActive: z.boolean().default(true),
});

type ProductFormData = z.infer<typeof productSchema>;

interface Props {
  product?: Product | null;
  onSuccess: () => void;
  onCancel: () => void;
}

/* ================= COMPONENT ================= */

const ProductForm: React.FC<Props> = ({ product, onSuccess, onCancel }) => {
  const { post, put, get } = useApi<any>();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [isCreatingNewCategory, setIsCreatingNewCategory] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      type: '',
      categoryId: '',
      categoryName: '',
      isActive: true,
    },
  });

  const productType = watch('type');
  const categoryId = watch('categoryId');

  /* ================= FETCH CATEGORIES ================= */

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await get('/products/categories?limit=100');
        const data = Array.isArray(res) ? res : res?.data || [];
        setCategories(data);
      } catch {
        Toast.show({ type: 'error', text1: 'Failed to load categories' });
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  /* ================= EDIT MODE ================= */

  useEffect(() => {
    if (!product) return;

    reset({
      name: product.name,
      description: product.description || '',
      type: product.type,
      sku: product.sku || '',
      hsnCode: product.hsnCode || '',
      costPrice: String(product.costPrice),
      sellingPrice: String(product.sellingPrice),
      taxRate: String(product.taxRate || ''),
      stockQuantity: String(product.stockQuantity || ''),
      lowStockThreshold: String(product.lowStockThreshold || ''),
      unit: product.unit || '',
      categoryId: product.categoryId || '',
      categoryName: '',
      isActive: product.isActive,
    });
  }, [product]);

  /* ================= CATEGORY CHANGE ================= */

  const handleCategoryChange = (value: string) => {
    if (value === 'create_new') {
      setIsCreatingNewCategory(true);
      setValue('categoryId', '');
      setValue('categoryName', '');
    } else {
      setIsCreatingNewCategory(false);
      setValue('categoryId', value);
      setValue('categoryName', '');
    }
  };

  /* ================= SUBMIT ================= */

  const onSubmit = async (data: ProductFormData) => {
    try {
      if (isCreatingNewCategory && !data.categoryName) {
        Toast.show({ type: 'error', text1: 'Enter category name' });
        return;
      }

      if (!isCreatingNewCategory && !data.categoryId) {
        Toast.show({ type: 'error', text1: 'Select category' });
        return;
      }

      const payload: any = {
        ...data,
        costPrice: Number(data.costPrice),
        sellingPrice: Number(data.sellingPrice),
        taxRate: Number(data.taxRate || 0),
        stockQuantity:
          productType === 'goods' ? Number(data.stockQuantity || 0) : 0,
        lowStockThreshold:
          productType === 'goods' ? Number(data.lowStockThreshold || 0) : 0,
        unit: productType === 'goods' ? data.unit : '',
      };

      if (isCreatingNewCategory) delete payload.categoryId;
      else delete payload.categoryName;

      if (product?.id) {
        await put(`/products/${product.id}`, payload);
        Toast.show({ type: 'success', text1: 'Product updated' });
      } else {
        await post('/products', payload);
        Toast.show({ type: 'success', text1: 'Product created' });
      }

      onSuccess();
    } catch {
      Toast.show({ type: 'error', text1: 'Failed to save product' });
    }
  };

  /* ================= UI HELPERS ================= */

  const renderInput = (
    name: keyof ProductFormData,
    label: string,
    keyboardType: any = 'default'
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange } }) => (
        <View style={styles.inputGroup}>
          <Text style={styles.label}>{label}</Text>
          <TextInput
            style={[styles.input, errors[name] && styles.errorInput]}
            value={value as string}
            onChangeText={onChange}
            keyboardType={keyboardType}
          />
          {errors[name] && (
            <Text style={styles.errorText}>{errors[name]?.message}</Text>
          )}
        </View>
      )}
    />
  );

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  /* ================= RENDER ================= */

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {renderInput('name', 'Product Name')}
      {renderInput('description', 'Description')}

      {/* TYPE */}
      <Controller
        control={control}
        name="type"
        render={({ field: { value, onChange } }) => (
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Product Type</Text>
            <Picker selectedValue={value} onValueChange={onChange}>
              <Picker.Item label="Select Type" value="" />
              <Picker.Item label="Goods" value="goods" />
              <Picker.Item label="Service" value="service" />
              <Picker.Item label="Digital" value="digital" />
            </Picker>
            {errors.type && <Text style={styles.errorText}>{errors.type.message}</Text>}
          </View>
        )}
      />

      {renderInput('sku', 'SKU')}
      {renderInput('hsnCode', 'HSN Code')}
      {renderInput('costPrice', 'Cost Price', 'numeric')}
      {renderInput('sellingPrice', 'Selling Price', 'numeric')}
      {renderInput('taxRate', 'Tax Rate (%)', 'numeric')}

      {productType === 'goods' && (
        <>
          {renderInput('stockQuantity', 'Stock Quantity', 'numeric')}
          {renderInput('lowStockThreshold', 'Low Stock Threshold', 'numeric')}
          {renderInput('unit', 'Unit')}
        </>
      )}

      {/* CATEGORY */}
      {!isCreatingNewCategory ? (
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Category</Text>
          <Picker selectedValue={categoryId} onValueChange={handleCategoryChange}>
            <Picker.Item label="Select Category" value="" />
            {categories.map(c => (
              <Picker.Item key={c.id} label={c.name} value={c.id} />
            ))}
            <Picker.Item label="+ Create New Category" value="create_new" />
          </Picker>
        </View>
      ) : (
        <View style={styles.row}>
          {renderInput('categoryName', 'New Category Name')}
          <TouchableOpacity
            style={styles.cancelMini}
            onPress={() => setIsCreatingNewCategory(false)}
          >
            <Text style={{ color: '#fff' }}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* BUTTONS */}
      <View style={styles.buttonRow}>
        <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
          <Text style={styles.btnText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.submitBtn}
          onPress={handleSubmit(onSubmit)}
        >
          <Text style={styles.btnText}>
            {product ? 'Update Product' : 'Create Product'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default ProductForm;

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  container: { padding: 16 },
  inputGroup: { marginBottom: 12 },
  label: { marginBottom: 4, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 8,
    borderRadius: 6,
  },
  errorInput: { borderColor: 'red' },
  errorText: { color: 'red', marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center' },
  cancelMini: {
    backgroundColor: '#6c757d',
    padding: 10,
    marginLeft: 8,
    borderRadius: 6,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 20,
  },
  submitBtn: {
    backgroundColor: '#007bff',
    padding: 12,
    borderRadius: 6,
    marginLeft: 8,
  },
  cancelBtn: {
    backgroundColor: '#6c757d',
    padding: 12,
    borderRadius: 6,
  },
  btnText: { color: '#fff', fontWeight: '600' },
});




// import React, { useEffect, useState } from 'react';
// import {
//   View,
//   Text,
//   TextInput,
//   ScrollView,
//   StyleSheet,
//   TouchableOpacity,
//   ActivityIndicator,
// } from 'react-native';
// import { Controller, useForm } from 'react-hook-form';
// import { z } from 'zod';
// import { zodResolver } from '@hookform/resolvers/zod';
// import { Picker } from '@react-native-picker/picker';
// import Toast from 'react-native-toast-message';
// import { useApi } from '../../hooks/useApi';
// import { Product, Category } from '../../types';
// import { get } from 'lodash';

// const productSchema = z.object({
//   name: z.string().min(1, 'Product name is required'),
//   description: z.string().optional(),
//   type: z.enum(['goods', 'service', 'digital'], {
//     required_error: 'Product type is required',
//   }),
//   sku: z.string().optional(),
//   hsnCode: z.string().optional(),
//   costPrice: z.string(),
//   sellingPrice: z.string(),
//   taxRate: z.string().optional(),
//   stockQuantity: z.string().optional(),
//   lowStockThreshold: z.string().optional(),
//   unit: z.string().optional(),
//   categoryId: z.string().min(1, 'Category is required'),
//   isActive: z.boolean().default(true),
// });

// type ProductFormData = z.infer<typeof productSchema>;

// interface Props {
//   product?: Product | null;
//   onSuccess: () => void;
//   onCancel: () => void;
// }

// const ProductForm: React.FC<Props> = ({ product, onSuccess, onCancel }) => {
//   const { post, put, get: apiGet } = useApi<any>();
//   const [categories, setCategories] = useState<Category[]>([]);
//   const [loading, setLoading] = useState(true);

//   const {
//     control,
//     handleSubmit,
//     reset,
//     watch,
//     formState: { errors, isSubmitting },
//   } = useForm<ProductFormData>({
//     resolver: zodResolver(productSchema),
//   });

//   const productType = watch('type');

//   useEffect(() => {
//     const fetchCategories = async () => {
//       try {
//         const res = await apiGet('/products/categories?limit=100');
//         const data = Array.isArray(res) ? res : res?.data || [];
//         setCategories(data);
//       } catch {
//         Toast.show({ type: 'error', text1: 'Failed to load categories' });
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchCategories();
//   }, []);

//   useEffect(() => {
//     if (product) {
//       reset({
//         name: product.name,
//         description: product.description || '',
//         type: product.type,
//         sku: product.sku || '',
//         hsnCode: product.hsnCode || '',
//         costPrice: String(product.costPrice),
//         sellingPrice: String(product.sellingPrice),
//         taxRate: String(product.taxRate || ''),
//         stockQuantity: String(product.stockQuantity || ''),
//         lowStockThreshold: String(product.lowStockThreshold || ''),
//         unit: product.unit || '',
//         categoryId: product.categoryId || '',
//         isActive: product.isActive,
//       });
//     }
//   }, [product]);

//   const onSubmit = async (data: ProductFormData) => {
//     try {
//       const payload = {
//         ...data,
//         costPrice: Number(data.costPrice),
//         sellingPrice: Number(data.sellingPrice),
//         taxRate: Number(data.taxRate || 0),
//         stockQuantity: Number(data.stockQuantity || 0),
//         lowStockThreshold: Number(data.lowStockThreshold || 0),
//       };

//       if (product?.id) {
//         await put(`/products/${product.id}`, payload);
//         Toast.show({ type: 'success', text1: 'Product updated successfully' });
//       } else {
//         await post('/products', payload);
//         Toast.show({ type: 'success', text1: 'Product created successfully' });
//       }

//       onSuccess();
//     } catch {
//       Toast.show({ type: 'error', text1: 'Failed to save product' });
//     }
//   };

//   const renderInput = (
//     name: keyof ProductFormData,
//     label: string,
//     placeholder = '',
//     keyboardType: any = 'default'
//   ) => {
//     const errorMessage = get(errors, name)?.message as string | undefined;

//     return (
//       <Controller
//         control={control}
//         name={name}
//         render={({ field: { onChange, value } }) => (
//           <View style={styles.inputContainer}>
//             <Text style={styles.label}>{label}</Text>
//             <TextInput
//               style={[styles.input, errorMessage && styles.inputError]}
//               value={value as string}
//               onChangeText={onChange}
//               placeholder={placeholder}
//               keyboardType={keyboardType}
//               editable={!isSubmitting}
//             />
//             {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
//           </View>
//         )}
//       />
//     );
//   };

//   if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

//   return (
//     <ScrollView contentContainerStyle={styles.container}>
//       {renderInput('name', 'Product Name')}
//       {renderInput('description', 'Description')}
      
//       {/* Product Type */}
//       <Controller
//         control={control}
//         name="type"
//         render={({ field: { onChange, value } }) => (
//           <View style={styles.inputContainer}>
//             <Text style={styles.label}>Product Type</Text>
//             <Picker selectedValue={value} onValueChange={onChange}>
//               <Picker.Item label="Select Type" value="" />
//               <Picker.Item label="Goods" value="goods" />
//               <Picker.Item label="Service" value="service" />
//               <Picker.Item label="Digital" value="digital" />
//             </Picker>
//             {errors.type && <Text style={styles.errorText}>{errors.type.message}</Text>}
//           </View>
//         )}
//       />

//       {renderInput('sku', 'SKU')}
//       {renderInput('hsnCode', 'HSN Code')}
//       {renderInput('costPrice', 'Cost Price', '', 'numeric')}
//       {renderInput('sellingPrice', 'Selling Price', '', 'numeric')}
//       {renderInput('taxRate', 'Tax Rate (%)', '', 'numeric')}

//       {productType === 'goods' && (
//         <>
//           {renderInput('stockQuantity', 'Stock Quantity', '', 'numeric')}
//           {renderInput('lowStockThreshold', 'Low Stock Threshold', '', 'numeric')}
//           {renderInput('unit', 'Unit (pcs, kg, etc.)')}
//         </>
//       )}

//       {/* Category */}
//       <Controller
//         control={control}
//         name="categoryId"
//         render={({ field: { onChange, value } }) => (
//           <View style={styles.inputContainer}>
//             <Text style={styles.label}>Category</Text>
//             <Picker selectedValue={value} onValueChange={onChange}>
//               <Picker.Item label="Select Category" value="" />
//               {categories.map((c) => (
//                 <Picker.Item key={c.id} label={c.name} value={c.id} />
//               ))}
//             </Picker>
//             {errors.categoryId && (
//               <Text style={styles.errorText}>{errors.categoryId.message}</Text>
//             )}
//           </View>
//         )}
//       />

//       {/* Buttons */}
//       <View style={styles.buttonRow}>
//         <TouchableOpacity style={[styles.button, styles.cancelButton]} onPress={onCancel}>
//           <Text style={styles.buttonText}>Cancel</Text>
//         </TouchableOpacity>

//         <TouchableOpacity
//           style={styles.button}
//           onPress={handleSubmit(onSubmit)}
//           disabled={isSubmitting}
//         >
//           {isSubmitting ? (
//             <ActivityIndicator color="#fff" />
//           ) : (
//             <Text style={styles.buttonText}>
//               {product ? 'Update Product' : 'Create Product'}
//             </Text>
//           )}
//         </TouchableOpacity>
//       </View>
//     </ScrollView>
//   );
// };

// export default ProductForm;
// const styles = StyleSheet.create({
//   container: {
//     padding: 16,
//   },
//   inputContainer: {
//     marginBottom: 12,
//   },
//   label: {
//     marginBottom: 4,
//     fontWeight: '500',
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: '#ccc',
//     padding: 8,
//     borderRadius: 6,
//   },
//   inputError: {
//     borderColor: 'red',
//   },
//   errorText: {
//     color: 'red',
//     marginTop: 2,
//   },
//   buttonRow: {
//     flexDirection: 'row',
//     justifyContent: 'flex-end',
//     marginTop: 16,
//   },
//   button: {
//     backgroundColor: '#007bff',
//     padding: 12,
//     borderRadius: 6,
//     marginLeft: 8,
//     minWidth: 120,
//     alignItems: 'center',
//   },
//   cancelButton: {
//     backgroundColor: '#6c757d',
//   },
//   buttonText: {
//     color: '#fff',
//     fontWeight: '600',
//   },
// });
