import React, { useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useApi } from "../../hooks/useApi";
import { Invoice } from "../../types";
import Toast from "react-native-toast-message";

/* -------------------- Schema -------------------- */
const invoiceItemSchema = z.object({
  description: z.string().min(1, "Description required"),
  quantity: z.number().min(0.01),
  unitPrice: z.number().min(0),
});

const invoiceSchema = z.object({
  customerName: z.string().min(1, "Customer name required"),
  customerEmail: z.string().email("Invalid email"),
  issueDate: z.string().min(1, "Issue date required"),
  items: z.array(invoiceItemSchema).min(1, "Add at least one item"),
});

type InvoiceFormData = z.infer<typeof invoiceSchema>;

interface InvoiceFormProps {
  invoice?: Invoice;
  onSuccess: () => void;
  onCancel: () => void;
}

const InvoiceForm: React.FC<InvoiceFormProps> = ({
  invoice,
  onSuccess,
  onCancel,
}) => {
  const { post, put } = useApi<Invoice>();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      issueDate: new Date().toISOString().split("T")[0],
      items: [{ description: "", quantity: 1, unitPrice: 0 }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  /* -------------------- Edit Mode -------------------- */
  useEffect(() => {
    if (invoice) {
      reset({
        customerName: invoice.customer?.name || "",
        customerEmail: invoice.customer?.email || "",
        issueDate: invoice.issueDate.split("T")[0],
        items:
          invoice.items?.map((i) => ({
            description: i.description,
            quantity: Number(i.quantity),
            unitPrice: Number(i.unitPrice),
          })) || [],
      });
    }
  }, [invoice, reset]);

  /* -------------------- Submit -------------------- */
  const onSubmit = async (data: InvoiceFormData) => {
    try {
      const payload = {
        ...data,
        issueDate: new Date(data.issueDate).toISOString(),
      };

      if (invoice?.id) {
        await put(`/invoices/${invoice.id}`, payload);
        Toast.show({ type: "success", text1: "Invoice updated ✅" });
      } else {
        await post("/invoices", payload);
        Toast.show({ type: "success", text1: "Invoice created ✅" });
      }

      onSuccess();
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: err?.message || "Failed to save invoice",
      });
    }
  };

  /* -------------------- Render Input -------------------- */
  const renderInput = (
    name: any,
    label: string,
    keyboardType: "default" | "numeric" = "default"
  ) => (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => (
        <View style={styles.inputContainer}>
          <Text style={styles.label}>{label}</Text>
          <TextInput
            style={[
              styles.input,
              errors?.[name as keyof InvoiceFormData] && styles.inputError,
            ]}
            value={String(value ?? "")}
            onChangeText={(v) =>
              keyboardType === "numeric" ? onChange(Number(v)) : onChange(v)
            }
            keyboardType={keyboardType}
          />
          {errors?.[name as keyof InvoiceFormData] && (
            <Text style={styles.errorText}>
              {(errors as any)[name]?.message}
            </Text>
          )}
        </View>
      )}
    />
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {renderInput("customerName", "Customer Name")}
      {renderInput("customerEmail", "Customer Email")}
      {renderInput("issueDate", "Issue Date (YYYY-MM-DD)")}

      <Text style={styles.sectionTitle}>Items</Text>

      {fields.map((field, index) => (
        <View key={field.id} style={styles.itemBox}>
          <Controller
            control={control}
            name={`items.${index}.description`}
            render={({ field: f }) => (
              <TextInput
                style={styles.input}
                placeholder="Description"
                value={f.value}
                onChangeText={f.onChange}
              />
            )}
          />

          <Controller
            control={control}
            name={`items.${index}.quantity`}
            render={({ field: f }) => (
              <TextInput
                style={styles.input}
                placeholder="Quantity"
                keyboardType="numeric"
                value={String(f.value)}
                onChangeText={(v) => f.onChange(Number(v))}
              />
            )}
          />

          <Controller
            control={control}
            name={`items.${index}.unitPrice`}
            render={({ field: f }) => (
              <TextInput
                style={styles.input}
                placeholder="Unit Price"
                keyboardType="numeric"
                value={String(f.value)}
                onChangeText={(v) => f.onChange(Number(v))}
              />
            )}
          />

          {fields.length > 1 && (
            <TouchableOpacity
              style={styles.removeBtn}
              onPress={() => remove(index)}
            >
              <Text style={styles.removeText}>Remove</Text>
            </TouchableOpacity>
          )}
        </View>
      ))}

      <TouchableOpacity
        style={styles.addItemBtn}
        onPress={() =>
          append({ description: "", quantity: 1, unitPrice: 0 })
        }
      >
        <Text style={styles.addItemText}>+ Add Item</Text>
      </TouchableOpacity>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          onPress={onCancel}
          style={[styles.button, styles.cancelButton]}
        >
          <Text style={styles.buttonText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleSubmit(onSubmit)}
          style={styles.button}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              {invoice ? "Update Invoice" : "Create Invoice"}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default InvoiceForm;
const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: "#fff",
  },
  inputContainer: {
    marginBottom: 12,
  },
  label: {
    fontWeight: "bold",
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 4,
    padding: 8,
    fontSize: 16,
  },
  inputError: {
    borderColor: "red",
  },
  errorText: {
    color: "red",
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginVertical: 12,
  },
  itemBox: {
    marginBottom: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
  },
  removeBtn: {
    marginTop: 8,
    alignSelf: "flex-end",
  },
  removeText: {
    color: "red",
    fontWeight: "bold",
  },
  addItemBtn: {
    marginVertical: 12,
    alignItems: "center",
  },
  addItemText: {
    color: "blue",
    fontWeight: "bold",
    fontSize: 16,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
  button: {
    flex: 1,
    backgroundColor: "#007bff",
    padding: 12,
    borderRadius: 6,
    alignItems: "center",
    marginHorizontal: 4,
  },
  cancelButton: {
    backgroundColor: "#6c757d",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
