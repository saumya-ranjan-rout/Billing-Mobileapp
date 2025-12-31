// G:\BillingMobile\MobileApp\src\screens\purchases\PurchaseForm.tsx

import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Switch,
  Alert,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useApi } from "../../hooks/useApi";
import Toast from "react-native-toast-message";
import { PurchaseOrder, Vendor, Product } from "../../types";
import { get } from "lodash";

/* -------------------- Schemas -------------------- */
const itemSchema = z.object({
  productId: z.string().min(1, "Product is required"),
  description: z.string().min(1, "Description is required"),
  quantity: z.number().min(1, "Quantity must be at least 1"),
  unit: z.string().min(1, "Unit is required"),
  unitPrice: z.number().min(0.01, "Unit price is required"),
  discount: z.number().min(0).max(100).default(0),
  taxType: z.enum(["CGST_SGST", "IGST"], { required_error: "Tax type is required" }),
  taxRate: z.number().min(0).max(100).default(0),
  cess: z.boolean().default(false),
  cessRate: z.number().min(0).optional(),
});

const purchaseSchema = z.object({
  vendorId: z.string().min(1, "Vendor is required"),
  type: z.enum(["product", "service", "expense"], { required_error: "Type is required" }),
  orderDate: z.string().min(1, "Order date is required"),
  expectedDeliveryDate: z.string().optional(),
  shippingAddress: z.string().optional(),
  billingAddress: z.string().optional(),
  termsAndConditions: z.string().optional(),
  notes: z.string().optional(),
  paymentMethod: z.string().min(1, "Payment method is required"),
  amountPaid: z.coerce.number().min(0),
  balanceDue: z.coerce.number().min(0),
  items: z.array(itemSchema).min(1, "At least one item is required"),
});

type PurchaseFormData = z.infer<typeof purchaseSchema>;

interface Props {
  purchaseOrder?: PurchaseOrder | null;
  onSuccess: () => void;
  onCancel: () => void;
}

/* -------------------- Component -------------------- */
const PurchaseForm: React.FC<Props> = ({ purchaseOrder, onSuccess, onCancel }) => {
  const { post, put, get: apiGet } = useApi<any>();
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<PurchaseFormData>({
    resolver: zodResolver(purchaseSchema),
    defaultValues: {
      orderDate: new Date().toISOString().split("T")[0],
      paymentMethod: "cash",
      amountPaid: 0,
      balanceDue: 0,
      type: "product",
      items: [
        {
          productId: "",
          description: "",
          quantity: 1,
          unit: "pcs",
          unitPrice: 0,
          discount: 0,
          taxType: "CGST_SGST",
          taxRate: 0,
          cess: false,
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "items",
  });

  const watchedItems = watch("items");
  const watchedAmountPaid = watch("amountPaid");

  const displayTotals = React.useMemo(() => {
    let subTotal = 0, discountTotal = 0, taxTotal = 0, cessTotal = 0;
    watchedItems?.forEach((item) => {
      if (!item) return;
      const base = item.quantity * item.unitPrice;
      const discount = (base * item.discount) / 100;
      const taxable = base - discount;
      const tax = (taxable * item.taxRate) / 100;
      const cess = item.cess ? (taxable * (item.cessRate || 0)) / 100 : 0;
      subTotal += base;
      discountTotal += discount;
      taxTotal += tax;
      cessTotal += cess;
    });
    const totalAmount = subTotal - discountTotal + taxTotal + cessTotal;
    return { subTotal, discountTotal, taxTotal, cessTotal, totalAmount };
  }, [watchedItems]);

  /* -------------------- Fetch Data -------------------- */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vendorsRes, productsRes] = await Promise.all([
          apiGet("/vendors?limit=100"),
          apiGet("/products?limit=100"),
        ]);
        setVendors(vendorsRes.data || vendorsRes || []);
        setProducts(productsRes.data || productsRes || []);
      } catch {
        Toast.show({ type: "error", text1: "Failed to load vendors/products" });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  /* -------------------- Edit Mode -------------------- */
  useEffect(() => {
    if (!purchaseOrder) return;
    reset({
      vendorId: purchaseOrder.vendorId || "",
      type: purchaseOrder.type,
      orderDate: purchaseOrder.orderDate.split("T")[0],
      expectedDeliveryDate: purchaseOrder.expectedDeliveryDate?.split("T")[0],
      shippingAddress: purchaseOrder.shippingAddress,
      billingAddress: purchaseOrder.billingAddress,
      termsAndConditions: purchaseOrder.termsAndConditions,
      notes: purchaseOrder.notes,
      paymentMethod: purchaseOrder.paymentMethod || "cash",
      amountPaid: purchaseOrder.amountPaid || 0,
      balanceDue: purchaseOrder.balanceDue || 0,
      items: purchaseOrder.items.map((i) => ({
        productId: i.productId || "",
        description: i.description || "",
        quantity: Number(i.quantity) || 1,
        unit: i.unit || "pcs",
        unitPrice: Number(i.unitPrice) || 0,
        discount: Number(i.discount) || 0,
        taxType: (i.taxType as "CGST_SGST" | "IGST") || "CGST_SGST",
        taxRate: Number(i.taxRate) || 0,
        cess: i.cess ?? false,
        cessRate: Number(i.cessRate) || 0,
      })),
    });
  }, [purchaseOrder, reset]);

  /* -------------------- Calculations -------------------- */
  const calculateItemTotal = (item: any) => {
    const base = item.quantity * item.unitPrice;
    const discount = (base * item.discount) / 100;
    const taxable = base - discount;
    const tax = (taxable * item.taxRate) / 100;
    const cess = item.cess ? (taxable * (item.cessRate || 0)) / 100 : 0;
    return { lineTotal: taxable + tax + cess, discount, tax, cess };
  };

  /* -------------------- Product Auto-fill -------------------- */
  const handleProductChange = (index: number, productId: string) => {
    const product = products.find((p) => p.id === productId);
    if (product) {
      setValue(`items.${index}.description`, product.name || "");
      setValue(`items.${index}.unitPrice`, Number(product.costPrice) || 0);
      setValue(`items.${index}.unit`, product.unit || "pcs");
      setValue(`items.${index}.taxRate`, Number(product.taxRate) || 0);
    }
  };

  /* -------------------- Submit -------------------- */
  const onSubmit = async (data: PurchaseFormData) => {
    Alert.alert("hi");
    console.log("UPDATE ID:", purchaseOrder?.id);
    // Fresh calculation from submitted data
    const calculateTotalsFromData = (items: typeof data.items) => {
      let subTotal = 0,
        discountTotal = 0,
        taxTotal = 0,
        cessTotal = 0;

      items.forEach((item) => {
        const base = item.quantity * item.unitPrice;
        const discount = (base * item.discount) / 100;
        const taxable = base - discount;
        const tax = (taxable * item.taxRate) / 100;
        const cess = item.cess ? (taxable * (item.cessRate || 0)) / 100 : 0;

        subTotal += base;
        discountTotal += discount;
        taxTotal += tax;
        cessTotal += cess;
      });

      const totalAmount = subTotal - discountTotal + taxTotal + cessTotal;
      return { totalAmount };
    };

    const { totalAmount } = calculateTotalsFromData(data.items);

    // Validate CESS
    for (const item of data.items) {
      if (item.cess && (!item.cessRate || item.cessRate <= 0)) {
        Toast.show({ type: "error", text1: "CESS Rate must be > 0 when enabled" });
        return;
      }
    }

    if (data.amountPaid > totalAmount) {
      Toast.show({ type: "error", text1: "Amount Paid cannot exceed Total" });
      return;
    }

    try {
      const payload = {
        ...data,
        balanceDue: Math.max(totalAmount - data.amountPaid, 0),
        orderDate: new Date(data.orderDate).toISOString(),
        expectedDeliveryDate: data.expectedDeliveryDate
          ? new Date(data.expectedDeliveryDate).toISOString()
          : undefined,
      };

      Toast.show({ type: "info", text1: purchaseOrder?.id ? "Updating..." : "Creating..." });

      if (purchaseOrder?.id) {
        await put(`/purchases/${purchaseOrder.id}`, payload);
        Toast.show({ type: "success", text1: "Purchase updated successfully ✅" });
      } else {
        await post("/purchases", payload);
        Toast.show({ type: "success", text1: "Purchase created successfully ✅" });
      }

      onSuccess();
    } catch (err: any) {
      console.error("Save error:", err);
      Toast.show({
        type: "error",
        text1: "Failed to save",
        text2: err?.message || "Unknown error",
      });
    }
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
const onError = (errors: any) => {
  console.log("FORM ERRORS 👉", errors);
};
  /* -------------------- Render Helpers -------------------- */
  const renderInput = (name: any, label: string, props = {}) => (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => {
        const error = get(errors, name)?.message;
        return (
          <View style={styles.inputBox}>
            <Text style={styles.label}>{label}</Text>
            <TextInput
              style={[styles.input, error && styles.errorInput]}
              value={value?.toString() || ""}
              onChangeText={(v) =>
                onChange(props.type === "number" ? Number(v) || 0 : v)
              }
              keyboardType={props.type === "number" ? "numeric" : "default"}
              {...props}
            />
            {error && <Text style={styles.errorText}>{error}</Text>}
          </View>
        );
      }}
    />
  );

  const renderPicker = (name: any, label: string, items: { label: string; value: string }[]) => (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value } }) => {
        const error = get(errors, name)?.message;
        return (
          <View style={styles.inputBox}>
            <Text style={styles.label}>{label}</Text>
            <View style={[styles.pickerContainer, error && styles.errorInput]}>
              <Picker selectedValue={value} onValueChange={onChange}>
                {items.map((item) => (
                  <Picker.Item key={item.value} label={item.label} value={item.value} />
                ))}
              </Picker>
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
          </View>
        );
      }}
    />
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Vendor & Type */}
      <View style={styles.grid}>
        {renderPicker(
          "vendorId",
          "Vendor",
          vendors.map((v) => ({ label: v.name, value: v.id }))
        )}
        {renderPicker("type", "Type", [
          { label: "Product", value: "product" },
          { label: "Service", value: "service" },
          { label: "Expense", value: "expense" },
        ])}
      </View>

      {/* Dates */}
      <View style={styles.grid}>
        {renderInput("orderDate", "Order Date", { type: "date" })}
        {renderInput("expectedDeliveryDate", "Expected Delivery Date", { type: "date" })}
      </View>

      {/* Items Section */}
      <Text style={styles.section}>Items</Text>
      {fields.map((field, index) => {
        const itemTotal = calculateItemTotal(watchedItems[index]);
        return (
          <View key={field.id} style={styles.itemCard}>
            <View style={styles.grid}>
              <View style={styles.fullWidth}>
                <Controller
                  control={control}
                  name={`items.${index}.productId`}
                  render={({ field: { onChange, value } }) => (
                    <View style={styles.inputBox}>
                      <Text style={styles.label}>Product</Text>
                      <View style={[styles.pickerContainer, get(errors, `items.${index}.productId`) && styles.errorInput]}>
                        <Picker
                          selectedValue={value}
                          onValueChange={(val) => {
                            onChange(val);
                            handleProductChange(index, val);
                          }}
                        >
                          <Picker.Item label="Select Product" value="" />
                          {products.map((p) => (
                            <Picker.Item key={p.id} label={p.name} value={p.id} />
                          ))}
                        </Picker>
                      </View>
                      {get(errors, `items.${index}.productId`) && (
                        <Text style={styles.errorText}>
                          {get(errors, `items.${index}.productId`)?.message}
                        </Text>
                      )}
                    </View>
                  )}
                />
              </View>
            </View>

            <View style={styles.grid}>
              {renderInput(`items.${index}.description`, "Description")}
              {renderInput(`items.${index}.quantity`, "Quantity", { type: "number" })}
              {renderInput(`items.${index}.unit`, "Unit")}
            </View>

            <View style={styles.grid}>
              {renderInput(`items.${index}.unitPrice`, "Unit Price (₹)", { type: "number" })}
              {renderInput(`items.${index}.discount`, "Discount (%)", { type: "number" })}
              {renderPicker(`items.${index}.taxType`, "Tax Type", [
                { label: "CGST & SGST", value: "CGST_SGST" },
                { label: "IGST", value: "IGST" },
              ])}
              {renderInput(`items.${index}.taxRate`, "Tax Rate (%)", { type: "number" })}
            </View>

            <View style={styles.row}>
              <Text>CESS</Text>
              <Controller
                control={control}
                name={`items.${index}.cess`}
                render={({ field: { value, onChange } }) => (
                  <Switch value={value} onValueChange={onChange} />
                )}
              />
            </View>

            {watchedItems[index]?.cess &&
              renderInput(`items.${index}.cessRate`, "CESS Rate (%)", { type: "number" })}

            <View style={styles.totalRow}>
              <Text style={styles.label}>Line Total:</Text>
              <Text style={styles.totalText}>₹{itemTotal.lineTotal.toFixed(2)}</Text>
            </View>

            {fields.length > 1 && (
              <TouchableOpacity style={styles.removeBtn} onPress={() => remove(index)}>
                <Text style={styles.btnText}>Remove Item</Text>
              </TouchableOpacity>
            )}
          </View>
        );
      })}

      <TouchableOpacity
        style={styles.addBtn}
        onPress={() =>
          append({
            productId: "",
            description: "",
            quantity: 1,
            unit: "pcs",
            unitPrice: 0,
            discount: 0,
            taxType: "CGST_SGST",
            taxRate: 0,
            cess: false,
          })
        }
      >
        <Text style={styles.btnText}>+ Add Item</Text>
      </TouchableOpacity>

      {/* Order Summary */}
      <View style={styles.summaryCard}>
        <Text style={styles.section}>Order Summary</Text>
        <View style={styles.summaryRow}>
          <Text>Subtotal:</Text>
          <Text>₹{displayTotals.subTotal.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text>Discount:</Text>
          <Text style={{ color: "red" }}>-₹{displayTotals.discountTotal.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text>Tax:</Text>
          <Text>+₹{displayTotals.taxTotal.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text>CESS:</Text>
          <Text>+₹{displayTotals.cessTotal.toFixed(2)}</Text>
        </View>
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.bold}>Total:</Text>
          <Text style={styles.bold}>₹{displayTotals.totalAmount.toFixed(2)}</Text>
        </View>

        {renderPicker("paymentMethod", "Payment Method", [
          { label: "Cash", value: "cash" },
          { label: "Bank Transfer", value: "bank_transfer" },
          { label: "UPI", value: "upi" },
          { label: "Cheque", value: "cheque" },
          { label: "Credit Card", value: "credit_card" },
          { label: "Debit Card", value: "debit_card" },
          { label: "Wallet", value: "wallet" },
          { label: "Other", value: "other" },
        ])}

        {renderInput("amountPaid", "Amount Paid (₹)", { type: "number" })}

        <View style={styles.summaryRow}>
          <Text style={styles.bold}>Due Amount:</Text>
          <Text style={styles.bold}>
            ₹{Math.max(displayTotals.totalAmount - (watchedAmountPaid || 0), 0).toFixed(2)}
          </Text>
        </View>
      </View>

      {/* Additional Fields */}
      {renderInput("shippingAddress", "Shipping Address", { multiline: true, numberOfLines: 3 })}
      {renderInput("billingAddress", "Billing Address", { multiline: true, numberOfLines: 3 })}
      {renderInput("termsAndConditions", "Terms & Conditions", { multiline: true, numberOfLines: 4 })}
      {renderInput("notes", "Notes", { multiline: true, numberOfLines: 4 })}

      {/* Actions */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.cancelBtn} onPress={onCancel} disabled={isSubmitting}>
          <Text style={styles.btnText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.submitBtn}
          // onPress={handleSubmit(onSubmit)}
          onPress={handleSubmit(onSubmit, onError)}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>
              {purchaseOrder ? "Update Purchase" : "Create Purchase"}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default PurchaseForm;

/* -------------------- Styles -------------------- */
const styles = StyleSheet.create({
  container: { padding: 16 },
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },
  grid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -8 },
  fullWidth: { width: "100%", paddingHorizontal: 8 },
  inputBox: { marginBottom: 12, width: "50%", paddingHorizontal: 8 },
  label: { fontWeight: "500", marginBottom: 4 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 10,
    backgroundColor: "#fff",
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    backgroundColor: "#fff",
  },
  errorInput: { borderColor: "red" },
  errorText: { color: "red", marginTop: 4, fontSize: 12 },
  section: { fontSize: 18, fontWeight: "600", marginVertical: 16 },
  itemCard: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    backgroundColor: "#f9fafb",
  },
  row: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginVertical: 8 },
  totalRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, borderTopWidth: 1, borderColor: "#ccc" },
  totalText: { fontWeight: "600", fontSize: 16 },
  addBtn: {
    backgroundColor: "#10b981",
    padding: 14,
    borderRadius: 6,
    alignItems: "center",
    marginVertical: 12,
  },
  removeBtn: {
    backgroundColor: "#ef4444",
    padding: 10,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 12,
  },
  summaryCard: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 16,
    borderRadius: 8,
    backgroundColor: "#f0f9ff",
    marginVertical: 16,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 6,
  },
  bold: { fontWeight: "700", fontSize: 16 },
  footer: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 20,
  },
  submitBtn: {
    backgroundColor: "#2563eb",
    padding: 14,
    borderRadius: 6,
    minWidth: 120,
    alignItems: "center",
  },
  cancelBtn: {
    backgroundColor: "#6b7280",
    padding: 14,
    borderRadius: 6,
    minWidth: 100,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "600" },
});

// import React, { useEffect, useState } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   ScrollView,
//   StyleSheet,
//   TouchableOpacity,
//   ActivityIndicator,
//   Switch,
// } from "react-native";
// import { useForm, Controller, useFieldArray } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { z } from "zod";
// import { useApi } from "../../hooks/useApi";
// import Toast from "react-native-toast-message";
// import { PurchaseOrder, Vendor, Product } from "../../types";
// import { get } from "lodash";

// /* -------------------- Schemas -------------------- */

// const itemSchema = z.object({
//   productId: z.string().min(1, "Product is required"),
//   description: z.string().min(1),
//   quantity: z.number().min(1),
//   unit: z.string().min(1),
//   unitPrice: z.number().min(0),
//   discount: z.number().min(0).max(100),
//   taxRate: z.number().min(0),
//   cess: z.boolean(),
//   cessRate: z.number().optional(),
// });

// const purchaseSchema = z.object({
//   vendorId: z.string().min(1, "Vendor is required"),
//   type: z.enum(["product", "service", "expense"]),
//   orderDate: z.string().min(1),
//   paymentMethod: z.string().min(1),
//   amountPaid: z.number().min(0),
//   balanceDue: z.number().min(0),
//   items: z.array(itemSchema).min(1),
//   notes: z.string().optional(),
// });

// type PurchaseFormData = z.infer<typeof purchaseSchema>;

// interface Props {
//   purchaseOrder?: PurchaseOrder | null;
//   onSuccess: () => void;
//   onCancel: () => void;
// }

// /* -------------------- Component -------------------- */

// const PurchaseForm: React.FC<Props> = ({
//   purchaseOrder,
//   onSuccess,
//   onCancel,
// }) => {
//   const { post, put, get: apiGet } = useApi<any>();

//   const [vendors, setVendors] = useState<Vendor[]>([]);
//   const [products, setProducts] = useState<Product[]>([]);
//   const [loading, setLoading] = useState(true);

//   const {
//     control,
//     handleSubmit,
//     reset,
//     watch,
//     setValue,
//     formState: { errors, isSubmitting },
//   } = useForm<PurchaseFormData>({
//     resolver: zodResolver(purchaseSchema),
//     defaultValues: {
//       orderDate: new Date().toISOString().split("T")[0],
//       paymentMethod: "cash",
//       amountPaid: 0,
//       balanceDue: 0,
//       items: [
//         {
//           productId: "",
//           description: "",
//           quantity: 1,
//           unit: "pcs",
//           unitPrice: 0,
//           discount: 0,
//           taxRate: 0,
//           cess: false,
//         },
//       ],
//     },
//   });

//   const { fields, append, remove } = useFieldArray({
//     control,
//     name: "items",
//   });

//   const items = watch("items");

//   /* -------------------- Fetch Vendors & Products -------------------- */

//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const vendorsRes = await apiGet("/vendors?limit=100");
//         const productsRes = await apiGet("/products?limit=100");

//         setVendors(vendorsRes.data || []);
//         setProducts(productsRes.data || []);
//       } catch {
//         Toast.show({ type: "error", text1: "Failed to load data" });
//       } finally {
//         setLoading(false);
//       }
//     };
//     fetchData();
//   }, []);

//   /* -------------------- Edit Mode -------------------- */

//   useEffect(() => {
//     if (!purchaseOrder) return;

//     reset({
//       vendorId: purchaseOrder.vendorId,
//       type: purchaseOrder.type,
//       orderDate: purchaseOrder.orderDate.split("T")[0],
//       paymentMethod: purchaseOrder.paymentMethod,
//       amountPaid: purchaseOrder.amountPaid,
//       balanceDue: purchaseOrder.balanceDue,
//       items: purchaseOrder.items.map((i) => ({
//         productId: i.productId,
//         description: i.description,
//         quantity: Number(i.quantity),
//         unit: i.unit,
//         unitPrice: Number(i.unitPrice),
//         discount: Number(i.discount),
//         taxRate: Number(i.taxRate),
//         cess: i.cess,
//         cessRate: i.cessRate,
//       })),
//       notes: purchaseOrder.notes,
//     });
//   }, [purchaseOrder, reset]);

//   /* -------------------- Helpers -------------------- */

//   const calculateTotal = () => {
//     return items.reduce((sum, i) => {
//       const base = i.quantity * i.unitPrice;
//       const discount = (base * i.discount) / 100;
//       const tax = ((base - discount) * i.taxRate) / 100;
//       return sum + base - discount + tax;
//     }, 0);
//   };

//   /* -------------------- Submit -------------------- */

//   const onSubmit = async (data: PurchaseFormData) => {
//     try {
//       const total = calculateTotal();
//       const payload = {
//         ...data,
//         balanceDue: Math.max(total - data.amountPaid, 0),
//       };

//       if (purchaseOrder?.id) {
//         await put(`/purchases/${purchaseOrder.id}`, payload);
//         Toast.show({ type: "success", text1: "Purchase updated ✅" });
//       } else {
//         await post("/purchases", payload);
//         Toast.show({ type: "success", text1: "Purchase created ✅" });
//       }

//       onSuccess();
//     } catch {
//       Toast.show({ type: "error", text1: "Failed to save purchase ❌" });
//     }
//   };

//   /* -------------------- UI -------------------- */

//   if (loading) {
//     return (
//       <View style={styles.loading}>
//         <ActivityIndicator size="large" />
//       </View>
//     );
//   }

//   const renderInput = (
//     name: any,
//     label: string,
//     keyboardType: any = "default"
//   ) => (
//     <Controller
//       control={control}
//       name={name}
//       render={({ field: { onChange, value } }) => {
//         const error = get(errors, name)?.message;
//         return (
//           <View style={styles.inputBox}>
//             <Text style={styles.label}>{label}</Text>
//             <TextInput
//               style={[styles.input, error && styles.errorInput]}
//               value={String(value ?? "")}
//               onChangeText={(v) =>
//                 keyboardType === "numeric"
//                   ? onChange(Number(v))
//                   : onChange(v)
//               }
//               keyboardType={keyboardType}
//             />
//             {error && <Text style={styles.errorText}>{error}</Text>}
//           </View>
//         );
//       }}
//     />
//   );

//   return (
//     <ScrollView contentContainerStyle={styles.container}>
//       {renderInput("vendorId", "Vendor ID")}
//       {renderInput("type", "Type (product/service/expense)")}
//       {renderInput("orderDate", "Order Date")}
//       {renderInput("paymentMethod", "Payment Method")}
//       {renderInput("amountPaid", "Amount Paid", "numeric")}

//       <Text style={styles.section}>Items</Text>

//       {fields.map((field, index) => (
//         <View key={field.id} style={styles.itemCard}>
//           {renderInput(`items.${index}.productId`, "Product ID")}
//           {renderInput(`items.${index}.description`, "Description")}
//           {renderInput(`items.${index}.quantity`, "Quantity", "numeric")}
//           {renderInput(`items.${index}.unitPrice`, "Unit Price", "numeric")}
//           {renderInput(`items.${index}.taxRate`, "Tax Rate (%)", "numeric")}

//           <View style={styles.switchRow}>
//             <Text>CESS</Text>
//             <Controller
//               control={control}
//               name={`items.${index}.cess`}
//               render={({ field: { value, onChange } }) => (
//                 <Switch value={value} onValueChange={onChange} />
//               )}
//             />
//           </View>

//           {items[index]?.cess &&
//             renderInput(`items.${index}.cessRate`, "CESS Rate", "numeric")}

//           {fields.length > 1 && (
//             <TouchableOpacity
//               style={styles.removeBtn}
//               onPress={() => remove(index)}
//             >
//               <Text style={styles.btnText}>Remove Item</Text>
//             </TouchableOpacity>
//           )}
//         </View>
//       ))}

//       <TouchableOpacity
//         style={styles.addBtn}
//         onPress={() =>
//           append({
//             productId: "",
//             description: "",
//             quantity: 1,
//             unit: "pcs",
//             unitPrice: 0,
//             discount: 0,
//             taxRate: 0,
//             cess: false,
//           })
//         }
//       >
//         <Text style={styles.btnText}>+ Add Item</Text>
//       </TouchableOpacity>

//       <View style={styles.footer}>
//         <TouchableOpacity style={styles.cancelBtn} onPress={onCancel}>
//           <Text style={styles.btnText}>Cancel</Text>
//         </TouchableOpacity>
//         <TouchableOpacity
//           style={styles.submitBtn}
//           onPress={handleSubmit(onSubmit)}
//           disabled={isSubmitting}
//         >
//           {isSubmitting ? (
//             <ActivityIndicator color="#fff" />
//           ) : (
//             <Text style={styles.btnText}>
//               {purchaseOrder ? "Update Purchase" : "Create Purchase"}
//             </Text>
//           )}
//         </TouchableOpacity>
//       </View>
//     </ScrollView>
//   );
// };

// export default PurchaseForm;

// /* -------------------- Styles -------------------- */

// const styles = StyleSheet.create({
//   container: { padding: 16 },
//   loading: { flex: 1, justifyContent: "center", alignItems: "center" },
//   section: { fontSize: 18, fontWeight: "600", marginVertical: 12 },
//   inputBox: { marginBottom: 12 },
//   label: { fontWeight: "500", marginBottom: 4 },
//   input: {
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 6,
//     padding: 10,
//   },
//   errorInput: { borderColor: "red" },
//   errorText: { color: "red", marginTop: 2 },
//   itemCard: {
//     borderWidth: 1,
//     borderColor: "#e5e7eb",
//     padding: 12,
//     borderRadius: 8,
//     marginBottom: 12,
//   },
//   switchRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginVertical: 8,
//   },
//   addBtn: {
//     backgroundColor: "#10b981",
//     padding: 12,
//     borderRadius: 6,
//     alignItems: "center",
//     marginVertical: 12,
//   },
//   removeBtn: {
//     backgroundColor: "#ef4444",
//     padding: 10,
//     borderRadius: 6,
//     alignItems: "center",
//     marginTop: 8,
//   },
//   footer: {
//     flexDirection: "row",
//     justifyContent: "flex-end",
//     gap: 8,
//   },
//   submitBtn: {
//     backgroundColor: "#2563eb",
//     padding: 12,
//     borderRadius: 6,
//   },
//   cancelBtn: {
//     backgroundColor: "#6b7280",
//     padding: 12,
//     borderRadius: 6,
//   },
//   btnText: { color: "#fff", fontWeight: "600" },
// });
