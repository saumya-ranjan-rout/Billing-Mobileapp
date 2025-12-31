import React, { useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Picker } from '@react-native-picker/picker';
import { useApi } from '../../hooks/useApi';
import { Vendor } from '../../types';
// Assuming you have a toast library like react-native-toast-message
import Toast from 'react-native-toast-message';

const vendorSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  phone: z.string().optional(),
  type: z.enum(['supplier', 'service_provider', 'contractor']).default('supplier'),
  address: z.object({
    line1: z.string().min(1, 'Address is required'),
    line2: z.string().optional(),
    city: z.string().min(1, 'City is required'),
    state: z.string().min(1, 'State is required'),
    postalCode: z.string().min(1, 'Postal code is required'),
    country: z.string().min(1, 'Country is required'),
  }),
  gstin: z.string().optional(),
  pan: z.string().optional(),
  paymentTerms: z.string().optional(),
});

type VendorFormData = z.infer<typeof vendorSchema>;

interface VendorFormProps {
  vendor?: Vendor;
  onSuccess: () => void;
  onCancel: () => void;
}

const VendorForm: React.FC<VendorFormProps> = ({ vendor, onSuccess, onCancel }) => {
  const { post, put } = useApi<Vendor>();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<VendorFormData>({
    resolver: zodResolver(vendorSchema),
    defaultValues: {
      type: 'supplier',
      address: { country: 'India' },
    },
  });

  useEffect(() => {
    if (vendor) {
      reset({
        name: vendor.name,
        email: vendor.email || '',
        phone: vendor.phone || '',
        type: vendor.type,
        gstin: vendor.gstin || '',
        pan: vendor.pan || '',
        paymentTerms: vendor.paymentTerms || '',
        address: {
          line1: vendor.billingAddress?.line1 || '',
          line2: vendor.billingAddress?.line2 || '',
          city: vendor.billingAddress?.city || '',
          state: vendor.billingAddress?.state || '',
          postalCode: vendor.billingAddress?.postalCode || '',
          country: vendor.billingAddress?.country || 'India',
        },
      });
    }
  }, [vendor, reset]);

  const onSubmit = async (data: VendorFormData) => {
    try {
      const payload = {
        ...data,
        email: data.email || undefined,
        gstin: data.gstin || undefined,
        pan: data.pan || undefined,
      };

      if (vendor?.id) {
        await put(`/vendors/${vendor.id}`, payload);
        Toast.show({
          type: 'success',
          text1: 'Vendor updated successfully',
        });
      } else {
        await post(`/vendors`, payload);
        Toast.show({
          type: 'success',
          text1: 'Vendor created successfully',
        });
      }

      onSuccess();
    } catch (error: any) {
      console.error('Failed to save vendor:', error);
      Toast.show({
        type: 'error',
        text1: error?.message || 'Failed to save vendor',
      });
    }
  };

  const renderInput = (
    name: any,
    label: string,
    placeholder?: string,
    required?: boolean,
    keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad'
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, onBlur, value } }) => (
        <View style={styles.inputContainer}>
          <Text style={styles.label}>
            {label}
            {required && <Text style={styles.required}> *</Text>}
          </Text>
          <TextInput
            style={[styles.input, errors[name] && styles.inputError]}
            onBlur={onBlur}
            onChangeText={onChange}
            value={value}
            placeholder={placeholder}
            keyboardType={keyboardType || 'default'}
            editable={!isSubmitting}
          />
          {errors[name] && (
            <Text style={styles.errorText}>{errors[name]?.message}</Text>
          )}
        </View>
      )}
    />
  );

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.formContainer}>
        {/* Vendor Name */}
        {renderInput('name', 'Vendor Name', 'Enter vendor name', true)}

        {/* Vendor Type */}
        <Controller
          control={control}
          name="type"
          render={({ field: { onChange, value } }) => (
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Vendor Type</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={value}
                  onValueChange={onChange}
                  enabled={!isSubmitting}
                  style={styles.picker}
                >
                  <Picker.Item label="Supplier" value="supplier" />
                  <Picker.Item label="Service Provider" value="service_provider" />
                  <Picker.Item label="Contractor" value="contractor" />
                </Picker>
              </View>
              {errors.type && (
                <Text style={styles.errorText}>{errors.type.message}</Text>
              )}
            </View>
          )}
        />

        {/* Email */}
        {renderInput('email', 'Email', 'Enter email address', false, 'email-address')}

        {/* Phone */}
        {renderInput('phone', 'Phone', 'e.g., 9876543210', false, 'phone-pad')}

        {/* Tax ID */}
        {renderInput('gstin', 'Tax ID (GSTIN)', 'e.g., 22AAAAA0000A1Z5')}

        {/* PAN */}
        {renderInput('pan', 'PAN', 'e.g., ABCDE1234F')}

        {/* Payment Terms */}
        {renderInput('paymentTerms', 'Payment Terms', 'e.g., Net 30, Due on receipt')}

        {/* Address Section */}
        <View style={styles.sectionDivider} />
        <Text style={styles.sectionTitle}>Address</Text>

        {renderInput('address.line1', 'Address Line 1', 'Enter address', true)}
        {renderInput('address.line2', 'Address Line 2', 'Enter address line 2')}

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            {renderInput('address.city', 'City', 'Enter city', true)}
          </View>
          <View style={styles.halfWidth}>
            {renderInput('address.state', 'State', 'Enter state', true)}
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.halfWidth}>
            {renderInput('address.postalCode', 'Pincode', 'e.g., 560001', true, 'numeric')}
          </View>
          <View style={styles.halfWidth}>
            {renderInput('address.country', 'Country', 'Enter country', true)}
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={onCancel}
            disabled={isSubmitting}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.submitButton, isSubmitting && styles.buttonDisabled]}
            onPress={handleSubmit(onSubmit)}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>
                {vendor ? 'Update Vendor' : 'Create Vendor'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  formContainer: {
    padding: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 6,
  },
  required: {
    color: '#ef4444',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#111827',
  },
  inputError: {
    borderColor: '#ef4444',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 12,
    marginTop: 4,
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 24,
    marginBottom: 32,
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  cancelButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '500',
  },
  submitButton: {
    backgroundColor: '#3b82f6',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});

export default VendorForm;