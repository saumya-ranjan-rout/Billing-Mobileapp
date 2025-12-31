import React, { useEffect } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useApi } from '../../hooks/useApi';
import { Customer } from '../../types';
import Toast from "react-native-toast-message";
import { get } from 'lodash';


const customerSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().optional(),
  address: z.object({
    line1: z.string().min(1, 'Address is required'),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
    pincode: z.string().min(6, 'Pincode is required'),
    country: z.string().min(1, 'Country is required'),
  }),
  taxId: z.string().optional(),
});

type CustomerFormData = z.infer<typeof customerSchema>;

interface CustomerFormProps {
  customer?: Customer;
  onSuccess: () => void;
  onCancel: () => void;
  onRefresh: () => void;
}

const CustomerForm: React.FC<CustomerFormProps> = ({ customer, onSuccess, onCancel, onRefresh }) => {
  const { post, put } = useApi<Customer>();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      address: { country: 'India' },
    },
  });

  useEffect(() => {
    if (customer) {
      reset({
        name: customer.name,
        email: customer.email,
        phone: customer.phone || '',
        taxId: customer.gstin || customer.pan || '',
        address: {
          line1: customer.billingAddress?.line1 || '',
          city: customer.billingAddress?.city || '',
          state: customer.billingAddress?.state || '',
          pincode: customer.billingAddress?.pincode || '',
          country: customer.billingAddress?.country || 'India',
        },
      });
    }
  }, [customer, reset]);

  const handleApiError = (error: any, fallbackMessage: string) => {
    console.error(fallbackMessage, error);
    if (error?.message?.includes('fails to match') || error?.message?.includes('is required')) {
      error.message.split(',').forEach((msg: string) => toast.error(msg.trim()));
    } else {
    //   toast.error(error?.message || fallbackMessage);
      Toast.show({ type: "error", text1: fallbackMessage });
    }
  };

  const onSubmit = async (data: CustomerFormData) => {
    try {
      const payload = {
        name: data.name,
        email: data.email,
        phone: data.phone,
        gstin: data.taxId,
        address: data.address,
      };
      if (customer?.id) {
        await put(`/customers/${customer.id}`, payload);
        // toast.success('Customer updated successfully ✅');
        Toast.show({ type: "success", text1: "Customer updated successfully ✅" });
      } else {
        await post(`/customers`, payload);
        // toast.success('Customer created successfully ✅');
        Toast.show({ type: "success", text1: "Customer created successfully ✅" });
      }
      onRefresh();
      onSuccess();
    } catch (error: any) {
      const err = error?.message || 'Failed to save customer';
      handleApiError(error, err);
    }
  };

 const renderInput = (name: keyof CustomerFormData | `address.${string}`, label: string, placeholder = '') => (
  <Controller
    control={control}
    name={name as any}
    render={({ field: { onChange, onBlur, value } }) => {
      const errorMessage = get(errors, name as string)?.message as string | undefined;
      return (
        <View style={styles.inputContainer}>
          <Text style={styles.label}>{label}</Text>
          <TextInput
            style={[styles.input, errorMessage && styles.inputError]}
            onBlur={onBlur}
            onChangeText={onChange}
            value={value as string}
            placeholder={placeholder}
            editable={!isSubmitting}
          />
          {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}
        </View>
      );
    }}
  />
);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {renderInput('name', 'Name')}
      {renderInput('email', 'Email')}
      {renderInput('phone', 'Phone (e.g., 9876543210)')}
      {renderInput('taxId', 'Tax ID (e.g., 22AAAAA0000A1Z5)')}

      <Text style={styles.sectionTitle}>Address</Text>
      {renderInput('address.line1', 'Address Line 1')}
      {renderInput('address.city', 'City')}
      {renderInput('address.state', 'State')}
      {renderInput('address.pincode', 'Pincode (e.g., 560001)')}
      {renderInput('address.country', 'Country')}

      <View style={styles.buttonRow}>
        <TouchableOpacity onPress={onCancel} disabled={isSubmitting} style={[styles.button, styles.cancelButton]}>
          <Text style={styles.buttonText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleSubmit(onSubmit)} disabled={isSubmitting} style={styles.button}>
          {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>{customer ? 'Update Customer' : 'Create Customer'}</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '600', marginVertical: 12 },
  inputContainer: { marginBottom: 12 },
  label: { marginBottom: 4, fontWeight: '500' },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 8, borderRadius: 6 },
  inputError: { borderColor: 'red' },
  errorText: { color: 'red', marginTop: 2 },
  buttonRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 16 },
  button: { backgroundColor: '#007bff', padding: 12, borderRadius: 6, marginLeft: 8 },
  cancelButton: { backgroundColor: '#6c757d' },
  buttonText: { color: '#fff', fontWeight: '600' },
});

export default CustomerForm;
