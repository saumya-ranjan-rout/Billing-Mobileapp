import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  Modal,
  FlatList,
  TouchableWithoutFeedback,
} from "react-native";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useApi } from "../../hooks/useApi";
import { Invoice, Customer, Product } from "../../types";
import Toast from "react-native-toast-message";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";

/* -------------------- Schema (matches web) -------------------- */
const invoiceItemSchema = z.object({
  productId: z.string().optional(),
  description: z.string().min(1, "Description required"),
  quantity: z.number().min(0.01, "Quantity must be > 0"),
  unit: z.string().min(1, "Unit required"),
  unitPrice: z.number().min(0.01, "Unit price must be positive"),
  discount: z.number().min(0).max(100).default(0),
  taxRate: z.number().min(0).max(100).default(0),
  tax_type: z.string().optional().default("cgst_sgst"),
  has_cess: z.boolean().default(false),
  cess_value: z.number().min(0).max(100).default(0),
});

const invoiceSchema = z.object({
  customerName: z.string().min(1, "Customer name required"),
  customerEmail: z.string().email("Invalid email"),
  type: z.enum(["standard", "proforma", "credit", "debit"]),
  issueDate: z.string().min(1, "Issue date required"),
  paymentTerms: z.enum(["due_on_receipt", "net_7", "net_15", "net_30", "net_60"]),
  paymentMethod: z.enum([
    "cash",
    "bank_transfer",
    "cheque",
    "credit_card",
    "debit_card",
    "upi",
    "wallet",
    "other",
  ]),
  paymentAmount: z.number().min(0),
  shippingAddress: z.string().optional(),
  billingAddress: z.string().optional(),
  termsAndConditions: z.string().optional(),
  notes: z.string().optional(),
  items: z.array(invoiceItemSchema).min(1, "At least one item required"),
});

type InvoiceFormData = z.infer<typeof invoiceSchema>;

interface InvoiceFormProps {
  invoice?: Invoice | null;
  onSuccess: () => void;
  onCancel: () => void;
}

/* -------------------- Main Component -------------------- */
const InvoiceForm: React.FC<InvoiceFormProps> = ({ invoice, onSuccess, onCancel }) => {
  const { post, put, get } = useApi<any>();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal states for dropdowns
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [showProductModal, setShowProductModal] = useState<number | null>(null);
  const [showTypeModal, setShowTypeModal] = useState(false);
  const [showPaymentTermsModal, setShowPaymentTermsModal] = useState(false);
  const [showPaymentMethodModal, setShowPaymentMethodModal] = useState(false);
  const [showTaxTypeModal, setShowTaxTypeModal] = useState<number | null>(null);
  const [showIssueDatePicker, setShowIssueDatePicker] = useState(false);
const [isNewCustomer, setIsNewCustomer] = useState(false);
const [customerQuery, setCustomerQuery] = useState("");
const [showCustomerDropdown, setShowCustomerDropdown] = useState(false);


  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
    setValue,
  } = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      type: "standard",
      issueDate: new Date().toISOString().split("T")[0],
      paymentTerms: "net_15",
      paymentMethod: "cash",
      paymentAmount: 0,
      items: [
        {
          description: "",
          quantity: 1,
          unit: "pcs",
          unitPrice: 0,
          discount: 0,
          taxRate: 0,
          tax_type: "cgst_sgst",
          has_cess: false,
          cess_value: 0,
        },
      ],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });

  const items = watch("items");
  const issueDate = watch("issueDate");
  const paymentTerms = watch("paymentTerms");
   const paymentMethod = watch("paymentMethod");
  const customerName = watch("customerName");

  /* -------------------- Fetch Data -------------------- */
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [custRes, prodRes] = await Promise.all([
          get("/customers?limit=200"),
          get("/products?limit=200&isActive=true"),
        ]);
        setCustomers(Array.isArray(custRes) ? custRes : custRes?.data || []);
        setProducts(Array.isArray(prodRes) ? prodRes : prodRes?.data || []);
      } catch (err) {
        Toast.show({ type: "error", text1: "Failed to load data" });
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [get]);

  /* -------------------- Edit Mode Reset -------------------- */
  useEffect(() => {
    if (invoice) {
      reset({
        customerName: invoice.customer?.name || "",
        customerEmail: invoice.customer?.email || "",
        type: invoice.type || "standard",
        issueDate: invoice.issueDate.split("T")[0],
        paymentTerms: invoice.paymentTerms || "net_15",
        paymentMethod: invoice.paymentMethod || "cash",
        paymentAmount: invoice.amountPaid || 0,
        shippingAddress: invoice.shippingAddress || "",
        billingAddress: invoice.billingAddress || "",
        termsAndConditions: invoice.termsAndConditions || "",
        notes: invoice.notes || "",
        items: (invoice.items ?? []).map((item) => ({
          productId: item.productId ?? "",
          description: item.description ?? "",
          quantity: Number(item.quantity) || 1,
          unit: item.unit ?? "pcs",
          unitPrice: Number(item.unitPrice) || 0,
          discount: Number(item.discount) || 0,
          taxRate: Number(item.taxRate) || 0,
          tax_type: item.tax_type || "cgst_sgst",
          has_cess: item.has_cess || false,
          cess_value: Number(item.cess_value) || 0,
        })),
      });
    }
  }, [invoice, reset]);

  /* -------------------- Calculations -------------------- */
  const calculateItemTotals = (item: any) => {
    const discountAmount = (item.unitPrice * item.quantity * item.discount) / 100;
    const taxableAmount = item.unitPrice * item.quantity - discountAmount;
    const taxAmount = (taxableAmount * item.taxRate) / 100;
    const cessAmount = item.has_cess ? (taxableAmount * item.cess_value) / 100 : 0;
    const lineTotal = taxableAmount + taxAmount + cessAmount;
    return { discountAmount, taxAmount, cessAmount, lineTotal };
  };

  const calculateOrderTotals = () => {
    let subTotal = 0, discountTotal = 0, taxTotal = 0;
    items.forEach((item) => {
      const { discountAmount, taxAmount, cessAmount } = calculateItemTotals(item);
      subTotal += item.unitPrice * item.quantity;
      discountTotal += discountAmount;
      taxTotal += taxAmount + cessAmount;
    });
    const total = subTotal - discountTotal + taxTotal;
    const payment = watch("paymentAmount") || 0;
    const due = total - payment;
    return { subTotal, discountTotal, taxTotal, total, due };
  };

  const totals = calculateOrderTotals();

  const calculateDueDate = () => {
    if (!issueDate) return "";
    const date = new Date(issueDate);
    switch (paymentTerms) {
      case "due_on_receipt": return issueDate;
      case "net_7": date.setDate(date.getDate() + 7); break;
      case "net_15": date.setDate(date.getDate() + 15); break;
      case "net_30": date.setDate(date.getDate() + 30); break;
      case "net_60": date.setDate(date.getDate() + 60); break;
      default: return issueDate;
    }
    return date.toISOString().split("T")[0];
  };

  /* -------------------- Product Selection -------------------- */
  const handleProductSelect = (index: number, productId: string) => {
    if (productId === "custom") {
      setValue(`items.${index}.productId`, "");
      setShowProductModal(null);
      return;
    }
    const product = products.find((p) => p.id === productId);
    if (product) {
      setValue(`items.${index}.productId`, product.id);
      setValue(`items.${index}.description`, product.name);
      setValue(`items.${index}.unitPrice`, product.sellingPrice || 0);
      setValue(`items.${index}.unit`, product.unit || "pcs");
      setValue(`items.${index}.taxRate`, product.taxRate || 0);
    }
    setShowProductModal(null);
  };

  /* -------------------- Customer Selection (Creatable-like) -------------------- */
  const handleCustomerSelect = (customer: Customer | null) => {
    if (!customer) {
      setValue("customerName", "");
      setValue("customerEmail", "");
    } else {
      setValue("customerName", customer.name);
      setValue("customerEmail", customer.email || "");
    }
    setShowCustomerModal(false);
  };

  /* -------------------- Submit -------------------- */
  const onSubmit = async (data: InvoiceFormData) => {
    try {
      const payload = {
        ...data,
        issueDate: new Date(data.issueDate).toISOString(),
        dueDate: calculateDueDate(),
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
      Toast.show({ type: "error", text1: err?.message || "Failed to save" });
    }
  };

  if (loading) return <View style={styles.loading}><ActivityIndicator size="large" /></View>;

  /* -------------------- Reusable Input -------------------- */
  const TextField = ({ name, label, numeric = false, multiline = false }: any) => (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <View style={styles.field}>
          <Text style={styles.label}>{label}</Text>
          <TextInput
            style={[styles.input, multiline && { height: 80, textAlignVertical: "top" }]}
            value={numeric ? String(field.value ?? 0) : String(field.value ?? "")}
            onChangeText={(v) => field.onChange(numeric ? Number(v || 0) : v)}
            keyboardType={numeric ? "numeric" : "default"}
            multiline={multiline}
          />
          {(errors as any)?.[name.split(".")[0]]?.[name.split(".")[1]] && (
            <Text style={styles.errorText}>Required</Text>
          )}
        </View>
      )}
    />
  );
  const paymentMethodOptions = [
    { value: "cash", label: "Cash" },
    { value: "bank_transfer", label: "Bank Transfer" },
    { value: "cheque", label: "Cheque" },
    { value: "credit_card", label: "Credit Card" },
    { value: "debit_card", label: "Debit Card" },
    { value: "upi", label: "UPI" },
    { value: "wallet", label: "Wallet" },
    { value: "other", label: "Other" },
  ];

  const filteredCustomers = customers.filter(c =>
  c.name.toLowerCase().includes(customerQuery.toLowerCase())
);

const showCreateOption =
  customerQuery.length > 0 &&
  !customers.some(
    c => c.name.toLowerCase() === customerQuery.toLowerCase()
  );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* Customer Row */}
      <View style={styles.grid3}>
        {/* <View style={styles.field}>
          <Text style={styles.label}>Customer</Text>
          <TouchableOpacity
            style={styles.selectTrigger}
            onPress={() => setShowCustomerModal(true)}
            disabled={!!invoice}
          >
            <Text>{customerName || "Select or type customer"}</Text>
          </TouchableOpacity>
        </View> */}

<View style={styles.field}>
  <Text style={styles.label}>Customer</Text>

  <TextInput
    style={styles.input}
    placeholder="Search or create customer"
    value={customerQuery}
    onChangeText={(text) => {
      setCustomerQuery(text);
      setValue("customerName", text);
      setShowCustomerDropdown(true);
    }}
    onFocus={() => setShowCustomerDropdown(true)}
  />

  {showCustomerDropdown && (
    <View style={styles.dropdown}>
      <FlatList
        keyboardShouldPersistTaps="handled"
        data={[
          ...filteredCustomers,
          ...(showCreateOption
            ? [{ id: "__new__", name: `Create "${customerQuery}"` }]
            : []),
        ]}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.dropdownItem}
            onPress={() => {
              if (item.id === "__new__") {
                // New customer
                setValue("customerName", customerQuery);
                setValue("customerEmail", "");
              } else {
                // Existing customer
                setValue("customerName", item.name);
                setValue("customerEmail", item.email || "");
                setCustomerQuery(item.name);
              }
              setShowCustomerDropdown(false);
            }}
          >
            <Text>{item.name}</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  )}
</View>




        <TextField name="customerEmail" label="Customer Email" />

       
      </View>

      {/* Dates Row */}
      <View style={styles.grid3}>
       <View style={styles.field}>
          <Text style={styles.label}>Invoice Type</Text>
          <TouchableOpacity style={styles.selectTrigger} onPress={() => setShowTypeModal(true)}>
            <Text>{watch("type")}</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.field}>
          <Text style={styles.label}>Issue Date</Text>
          <TouchableOpacity onPress={() => setShowIssueDatePicker(true)}>
            <Text style={styles.input}>{issueDate}</Text>
          </TouchableOpacity>
          {showIssueDatePicker && (
            <DateTimePicker
              value={new Date(issueDate || new Date())}
              mode="date"
              onChange={(e, d) => {
                setShowIssueDatePicker(false);
                if (d) setValue("issueDate", d.toISOString().split("T")[0]);
              }}
            />
          )}
        </View>
        </View>
<View style={styles.grid3}>
        <View style={styles.field}>
          <Text style={styles.label}>Payment Terms</Text>
          <TouchableOpacity style={styles.selectTrigger} onPress={() => setShowPaymentTermsModal(true)}>
            <Text>{paymentTerms.replace("net_", "Net ").replace("_", " ")}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Due Date</Text>
          <Text style={[styles.input, { backgroundColor: "#f3f4f6" }]}>{calculateDueDate()}</Text>
        </View>
      </View>

      {/* Items Section */}
      <Text style={styles.sectionTitle}>Items</Text>
      {fields.map((field, index) => (
        <View key={field.id} style={styles.itemCard}>
          <View style={styles.grid12}>
            {/* <View style={{ flex: 4 }}>
              <Text style={styles.label}>Product</Text>
              <TouchableOpacity
                style={styles.selectTrigger}
                onPress={() => setShowProductModal(index)}
              >
                <Text>
                  {items[index].productId
                    ? products.find(p => p.id === items[index].productId)?.name || "Custom Item"
                    : "Select Product"}
                </Text>
              </TouchableOpacity>
            </View> */}
            <View style={{ flex: 4 }}>
  <Text style={styles.label}>Product</Text>

  <View style={styles.dropdownWrapper}>
    <Picker
      selectedValue={items[index].productId || ""}
      onValueChange={(val) => handleProductSelect(index, val)}
    >
      <Picker.Item label="Select Product" value="" />
      <Picker.Item label="Custom Item" value="custom" />

      {products.map(p => (
        <Picker.Item
          key={p.id}
          label={p.name}
          value={p.id}
        />
      ))}
    </Picker>
  </View>
</View>


            <View style={{ flex: 4 }}>
              <TextField name={`items.${index}.description`} label="Description" />
            </View>
</View>  <View style={styles.grid12}>
            <View style={{ flex: 2 }}>
              <TextField name={`items.${index}.quantity`} label="Quantity" numeric />
            </View>

            <View style={{ flex: 2 }}>
              <TextField name={`items.${index}.unit`} label="Unit" />
            </View>
          </View>

          <View style={[styles.grid12, { marginTop: 12 }]}>
            <View style={{ flex: 2 }}>
              <TextField name={`items.${index}.unitPrice`} label="Unit Price (₹)" numeric />
            </View>
            <View style={{ flex: 2 }}>
              <TextField name={`items.${index}.discount`} label="Discount (%)" numeric />
            </View>
</View>  <View style={[styles.grid12, { marginTop: 12 }]}>
            <View style={{ flex: 2 }}>
              <Text style={styles.label}>Tax Type</Text>
              <TouchableOpacity
                style={styles.selectTrigger}
                onPress={() => setShowTaxTypeModal(index)}
              >
                <Text>{items[index].tax_type === "cgst_sgst" ? "CGST & SGST" : "IGST"}</Text>
              </TouchableOpacity>
            </View>

            <View style={{ flex: 2 }}>
              <TextField name={`items.${index}.taxRate`} label="Tax Rate (%)" numeric />
            </View>
</View><View style={[styles.grid12, { marginTop: 12 }]}>
            <View style={{ flex: 1, justifyContent: "flex-end" }}>
              <Controller
                control={control}
                name={`items.${index}.has_cess`}
                render={({ field: f }) => (
                  <TouchableOpacity
                    style={{ flexDirection: "row", alignItems: "center" }}
                    onPress={() => f.onChange(!f.value)}
                  >
                    <View style={[styles.checkbox, f.value && styles.checkboxActive]} />
                    <Text style={{ marginLeft: 8 }}>CESS</Text>
                  </TouchableOpacity>
                )}
              />
            </View>

            {watch(`items.${index}.has_cess`) && (
              <View style={{ flex: 3 }}>
                <TextField name={`items.${index}.cess_value`} label="CESS Rate (%)" numeric />
              </View>
            )}

            <View style={{ flex: 3 }}>
              <Text style={styles.label}>Line Total (₹)</Text>
              <Text style={[styles.input, { backgroundColor: "#f3f4f6" }]}>
                {calculateItemTotals(items[index]).lineTotal.toFixed(2)}
              </Text>
            </View>
</View><View style={[styles.grid12, { marginTop: 12 }]}>
            {fields.length > 1 && (
              <View style={{ flex: 2, justifyContent: "flex-end" }}>
                <TouchableOpacity style={styles.removeBtn} onPress={() => remove(index)}>
                  <Text style={styles.removeText}>Remove</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      ))}

      <TouchableOpacity style={styles.addItemBtn} onPress={() => append({
        description: "", quantity: 1, unit: "pcs", unitPrice: 0,
        discount: 0, taxRate: 0, tax_type: "cgst_sgst", has_cess: false, cess_value: 0
      })}>
        <Text style={styles.addItemText}>+ Add Item</Text>
      </TouchableOpacity>

      {/* Summary */}
      <Text style={styles.sectionTitle}>Invoice Summary</Text>
      <View style={styles.summaryGrid}>
        <Text>Subtotal:</Text>
        <Text style={styles.amount}>₹{totals.subTotal.toFixed(2)}</Text>

        <Text>Discount:</Text>
        <Text style={[styles.amount, { color: "red" }]}>-₹{totals.discountTotal.toFixed(2)}</Text>

        <Text>Tax:</Text>
        <Text style={styles.amount}>+₹{totals.taxTotal.toFixed(2)}</Text>

        <Text style={styles.bold}>Total:</Text>
        <Text style={styles.bold}>₹{totals.total.toFixed(2)}</Text>

        {/* <Text>Payment Method:</Text> */}
        {/* <TouchableOpacity style={styles.selectTrigger} onPress={() => setShowPaymentMethodModal(true)}>
          <Text>{watch("paymentMethod")}</Text>
        </TouchableOpacity> */}
          {/* <TouchableOpacity style={styles.selectTrigger} onPress={() => setShowPaymentMethodModal(true)}>
          <Text>{paymentMethodOptions.find(o => o.value === paymentMethod)?.label || paymentMethod}</Text>
        </TouchableOpacity> */}
        <Text>Payment Method:</Text>

<View style={styles.dropdownWrapper}>
  <Picker
    selectedValue={paymentMethod}
    onValueChange={(val) => setValue("paymentMethod", val)}
  >
    {paymentMethodOptions.map(opt => (
      <Picker.Item
        key={opt.value}
        label={opt.label}
        value={opt.value}
      />
    ))}
  </Picker>
</View>



        <Text>Payment Amount:</Text>
        <TextField name="paymentAmount" numeric />

        <Text style={styles.bold}>Due:</Text>
        <Text style={styles.bold}>₹{totals.due.toFixed(2)}</Text>
      </View>

      {/* Extra Fields */}
      <TextField name="shippingAddress" label="Shipping Address" multiline />
      <TextField name="billingAddress" label="Billing Address" multiline />
      <TextField name="termsAndConditions" label="Terms & Conditions" multiline />
      <TextField name="notes" label="Notes" multiline />

      {/* Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity onPress={onCancel} style={styles.cancelBtn}>
          <Text style={styles.btnText}>Cancel</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleSubmit(onSubmit)} style={styles.submitBtn} disabled={isSubmitting}>
          {isSubmitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>{invoice ? "Update" : "Create"} Invoice</Text>}
        </TouchableOpacity>
      </View>

      {/* Modals for Dropdowns */}
      <Modal visible={showCustomerModal} transparent animationType="slide">
        <TouchableWithoutFeedback onPress={() => setShowCustomerModal(false)}>
          <View style={styles.modalOverlay} />
        </TouchableWithoutFeedback>
        <View style={styles.modalContent}>
          <FlatList
            data={[...customers, { id: "new", name: "➕ Create New Customer" } as any]}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.modalItem}
                onPress={() => item.id === "new" ? handleCustomerSelect(null) : handleCustomerSelect(item)}
              >
                <Text>{item.name}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>

      {/* Similar modals for other dropdowns (Product, Type, Payment Terms, etc.) */}
      {/* Product Modal */}
      {showProductModal !== null && (
        <Modal visible transparent animationType="slide">
          <TouchableWithoutFeedback onPress={() => setShowProductModal(null)}>
            <View style={styles.modalOverlay} />
          </TouchableWithoutFeedback>
          <View style={styles.modalContent}>
            <FlatList
              data={[{ id: "custom", name: "Custom Item" }, ...products]}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.modalItem}
                  onPress={() => handleProductSelect(showProductModal, item.id)}
                >
                  <Text>{item.name}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </Modal>
      )}

      {/* Add similar modals for Type, Payment Terms, Payment Method, Tax Type as needed */}
    </ScrollView>
  );
};

export default InvoiceForm;

/* -------------------- Styles -------------------- */
const styles = StyleSheet.create({
  container: { padding: 16, backgroundColor: "#fff" },
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },
  grid3: { flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  grid12: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  field: { flex: 1, marginHorizontal: 4 },
  label: { fontWeight: "600", marginBottom: 4, fontSize: 14 },
  input: { borderWidth: 1, borderColor: "#ccc", borderRadius: 6, padding: 10, backgroundColor: "#fff" },
  selectTrigger: { borderWidth: 1, borderColor: "#ccc", borderRadius: 6, padding: 12, backgroundColor: "#fff" },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginVertical: 16 },
  itemCard: { borderWidth: 1, borderColor: "#ddd", borderRadius: 8, padding: 12, marginBottom: 16 },
  checkbox: { width: 20, height: 20, borderWidth: 1, borderColor: "#000" },
  checkboxActive: { backgroundColor: "#007bff" },
  removeBtn: { backgroundColor: "#dc3545", padding: 10, borderRadius: 6, alignItems: "center" },
  removeText: { color: "#fff", fontWeight: "bold" },
  addItemBtn: { backgroundColor: "#e9ecef", padding: 12, borderRadius: 6, alignItems: "center", marginVertical: 12 },
  addItemText: { fontWeight: "bold", color: "#007bff" },
  summaryGrid: { alignSelf: "flex-end", width: "50%", marginVertical: 16 },
  amount: { textAlign: "right", fontWeight: "600" },
  bold: { fontWeight: "bold", fontSize: 16 },
  buttonRow: { flexDirection: "row", justifyContent: "flex-end", marginTop: 20 },
  cancelBtn: { backgroundColor: "#6c757d", padding: 14, borderRadius: 6, marginRight: 12 },
  submitBtn: { backgroundColor: "#007bff", padding: 14, borderRadius: 6 },
  btnText: { color: "#fff", fontWeight: "bold" },
  errorText: { color: "red", fontSize: 12, marginTop: 4 },
  modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)" },
  modalContent: { position: "absolute", bottom: 0, width: "100%", maxHeight: "60%", backgroundColor: "#fff", borderTopLeftRadius: 12, borderTopRightRadius: 12 },
  modalItem: { padding: 16, borderBottomWidth: 1, borderBottomColor: "#eee" },
  dropdownWrapper: {
  borderWidth: 1,
  borderColor: "#d1d5db",
  borderRadius: 6,
  backgroundColor: "#fff",
},
dropdown: {
  position: "absolute",
  top: 72,
  width: "100%",
  maxHeight: 200,
  backgroundColor: "#fff",
  borderWidth: 1,
  borderColor: "#d1d5db",
  borderRadius: 6,
  zIndex: 1000,
},

dropdownItem: {
  padding: 12,
  borderBottomWidth: 1,
  borderBottomColor: "#eee",
},

});



















































// import React, { useEffect } from "react";
// import {
//   View,
//   Text,
//   TextInput,
//   ScrollView,
//   StyleSheet,
//   TouchableOpacity,
//   ActivityIndicator,
// } from "react-native";
// import { useForm, Controller, useFieldArray } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { z } from "zod";
// import { useApi } from "../../hooks/useApi";
// import { Invoice } from "../../types";
// import Toast from "react-native-toast-message";

// /* -------------------- Schema -------------------- */
// const invoiceItemSchema = z.object({
//   description: z.string().min(1, "Description required"),
//   quantity: z.number().min(0.01),
//   unitPrice: z.number().min(0),
// });

// const invoiceSchema = z.object({
//   customerName: z.string().min(1, "Customer name required"),
//   customerEmail: z.string().email("Invalid email"),
//   issueDate: z.string().min(1, "Issue date required"),
//   items: z.array(invoiceItemSchema).min(1, "Add at least one item"),
// });

// type InvoiceFormData = z.infer<typeof invoiceSchema>;

// interface InvoiceFormProps {
//   invoice?: Invoice;
//   onSuccess: () => void;
//   onCancel: () => void;
// }

// const InvoiceForm: React.FC<InvoiceFormProps> = ({
//   invoice,
//   onSuccess,
//   onCancel,
// }) => {
//   const { post, put } = useApi<Invoice>();

//   const {
//     control,
//     handleSubmit,
//     formState: { errors, isSubmitting },
//     reset,
//   } = useForm<InvoiceFormData>({
//     resolver: zodResolver(invoiceSchema),
//     defaultValues: {
//       customerName: "",
//       customerEmail: "",
//       issueDate: new Date().toISOString().split("T")[0],
//       items: [{ description: "", quantity: 1, unitPrice: 0 }],
//     },
//   });

//   const { fields, append, remove } = useFieldArray({
//     control,
//     name: "items",
//   });

//   /* -------------------- Edit Mode -------------------- */
//   useEffect(() => {
//     if (invoice) {
//       reset({
//         customerName: invoice.customer?.name || "",
//         customerEmail: invoice.customer?.email || "",
//         issueDate: invoice.issueDate.split("T")[0],
//         items:
//           invoice.items?.map((i) => ({
//             description: i.description,
//             quantity: Number(i.quantity),
//             unitPrice: Number(i.unitPrice),
//           })) || [],
//       });
//     }
//   }, [invoice, reset]);

//   /* -------------------- Submit -------------------- */
//   const onSubmit = async (data: InvoiceFormData) => {
//     try {
//       const payload = {
//         ...data,
//         issueDate: new Date(data.issueDate).toISOString(),
//       };

//       if (invoice?.id) {
//         await put(`/invoices/${invoice.id}`, payload);
//         Toast.show({ type: "success", text1: "Invoice updated ✅" });
//       } else {
//         await post("/invoices", payload);
//         Toast.show({ type: "success", text1: "Invoice created ✅" });
//       }

//       onSuccess();
//     } catch (err: any) {
//       Toast.show({
//         type: "error",
//         text1: err?.message || "Failed to save invoice",
//       });
//     }
//   };

//   /* -------------------- Render Input -------------------- */
//   const renderInput = (
//     name: any,
//     label: string,
//     keyboardType: "default" | "numeric" = "default"
//   ) => (
//     <Controller
//       control={control}
//       name={name}
//       render={({ field: { onChange, value } }) => (
//         <View style={styles.inputContainer}>
//           <Text style={styles.label}>{label}</Text>
//           <TextInput
//             style={[
//               styles.input,
//               errors?.[name as keyof InvoiceFormData] && styles.inputError,
//             ]}
//             value={String(value ?? "")}
//             onChangeText={(v) =>
//               keyboardType === "numeric" ? onChange(Number(v)) : onChange(v)
//             }
//             keyboardType={keyboardType}
//           />
//           {errors?.[name as keyof InvoiceFormData] && (
//             <Text style={styles.errorText}>
//               {(errors as any)[name]?.message}
//             </Text>
//           )}
//         </View>
//       )}
//     />
//   );

//   return (
//     <ScrollView contentContainerStyle={styles.container}>
//       {renderInput("customerName", "Customer Name")}
//       {renderInput("customerEmail", "Customer Email")}
//       {renderInput("issueDate", "Issue Date (YYYY-MM-DD)")}

//       <Text style={styles.sectionTitle}>Items</Text>

//       {fields.map((field, index) => (
//         <View key={field.id} style={styles.itemBox}>
//           <Controller
//             control={control}
//             name={`items.${index}.description`}
//             render={({ field: f }) => (
//               <TextInput
//                 style={styles.input}
//                 placeholder="Description"
//                 value={f.value}
//                 onChangeText={f.onChange}
//               />
//             )}
//           />

//           <Controller
//             control={control}
//             name={`items.${index}.quantity`}
//             render={({ field: f }) => (
//               <TextInput
//                 style={styles.input}
//                 placeholder="Quantity"
//                 keyboardType="numeric"
//                 value={String(f.value)}
//                 onChangeText={(v) => f.onChange(Number(v))}
//               />
//             )}
//           />

//           <Controller
//             control={control}
//             name={`items.${index}.unitPrice`}
//             render={({ field: f }) => (
//               <TextInput
//                 style={styles.input}
//                 placeholder="Unit Price"
//                 keyboardType="numeric"
//                 value={String(f.value)}
//                 onChangeText={(v) => f.onChange(Number(v))}
//               />
//             )}
//           />

//           {fields.length > 1 && (
//             <TouchableOpacity
//               style={styles.removeBtn}
//               onPress={() => remove(index)}
//             >
//               <Text style={styles.removeText}>Remove</Text>
//             </TouchableOpacity>
//           )}
//         </View>
//       ))}

//       <TouchableOpacity
//         style={styles.addItemBtn}
//         onPress={() =>
//           append({ description: "", quantity: 1, unitPrice: 0 })
//         }
//       >
//         <Text style={styles.addItemText}>+ Add Item</Text>
//       </TouchableOpacity>

//       <View style={styles.buttonRow}>
//         <TouchableOpacity
//           onPress={onCancel}
//           style={[styles.button, styles.cancelButton]}
//         >
//           <Text style={styles.buttonText}>Cancel</Text>
//         </TouchableOpacity>

//         <TouchableOpacity
//           onPress={handleSubmit(onSubmit)}
//           style={styles.button}
//           disabled={isSubmitting}
//         >
//           {isSubmitting ? (
//             <ActivityIndicator color="#fff" />
//           ) : (
//             <Text style={styles.buttonText}>
//               {invoice ? "Update Invoice" : "Create Invoice"}
//             </Text>
//           )}
//         </TouchableOpacity>
//       </View>
//     </ScrollView>
//   );
// };

// export default InvoiceForm;
// const styles = StyleSheet.create({
//   container: {
//     padding: 16,
//     backgroundColor: "#fff",
//   },
//   inputContainer: {
//     marginBottom: 12,
//   },
//   label: {
//     fontWeight: "bold",
//     marginBottom: 4,
//   },
//   input: {
//     borderWidth: 1,
//     borderColor: "#ccc",
//     borderRadius: 4,
//     padding: 8,
//     fontSize: 16,
//   },
//   inputError: {
//     borderColor: "red",
//   },
//   errorText: {
//     color: "red",
//     marginTop: 4,
//   },
//   sectionTitle: {
//     fontSize: 18,
//     fontWeight: "bold",
//     marginVertical: 12,
//   },
//   itemBox: {
//     marginBottom: 12,
//     padding: 12,
//     borderWidth: 1,
//     borderColor: "#ddd",
//     borderRadius: 6,
//   },
//   removeBtn: {
//     marginTop: 8,
//     alignSelf: "flex-end",
//   },
//   removeText: {
//     color: "red",
//     fontWeight: "bold",
//   },
//   addItemBtn: {
//     marginVertical: 12,
//     alignItems: "center",
//   },
//   addItemText: {
//     color: "blue",
//     fontWeight: "bold",
//     fontSize: 16,
//   },
//   buttonRow: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginTop: 16,
//   },
//   button: {
//     flex: 1,
//     backgroundColor: "#007bff",
//     padding: 12,
//     borderRadius: 6,
//     alignItems: "center",
//     marginHorizontal: 4,
//   },
//   cancelButton: {
//     backgroundColor: "#6c757d",
//   },
//   buttonText: {
//     color: "#fff",
//     fontWeight: "bold",
//   },
// });
