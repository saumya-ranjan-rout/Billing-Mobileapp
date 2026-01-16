import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
  Modal,
  FlatList,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useApi } from "../../hooks/useApi";

const requestSchema = z.object({
  professionalId: z.string().min(1, "Please select a professional"),
});

type RequestFormData = z.infer<typeof requestSchema>;

const ProfessionalRequestForm: React.FC<{ onSuccess?: () => void }> = ({ onSuccess }) => {
  const [professionals, setProfessionals] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const { get, post } = useApi<any>();

  const {
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RequestFormData>({
    resolver: zodResolver(requestSchema),
    defaultValues: { professionalId: "" },
  });

  // Fetch professionals
  useEffect(() => {
    const fetchProfessionals = async () => {
      try {
        const res = await get("/professional-requests/professionals");
        const data = Array.isArray(res)
          ? res
          : Array.isArray(res?.data)
            ? res.data
            : [];
        setProfessionals(data);
      } catch (err: any) {
        console.error("Error fetching professionals:", err);
        Alert.alert("Error", err?.message || "Failed to load professionals");
      } finally {
        setLoading(false);
      }
    };
    fetchProfessionals();
  }, [get]);

  const onSubmit = async (data: RequestFormData) => {
    try {
      await post("/professional-requests", { requestedId: data.professionalId });
      Alert.alert("Success", "Request sent successfully!");
      setValue("professionalId", "");
      setSearchTerm("");
      onSuccess?.();
    } catch (err: any) {
      console.error("Failed to send request:", err);
      Alert.alert("Error", err?.message || "Failed to send request");
    }
  };

  if (loading) return <ActivityIndicator size="large" color="#2563EB" />;

  // Filter based on search term
  const filtered = professionals.filter((pro) => {
    const name = `${pro.firstName} ${pro.lastName}`.toLowerCase();
    const email = pro.email?.toLowerCase() || "";
    return name.includes(searchTerm.toLowerCase()) || email.includes(searchTerm.toLowerCase());
  });

  return (
    <View style={styles.container}>
      {/* <Text style={styles.label}>Select Professional *</Text> */}

      {/* Search Input */}
      {/* <TextInput
        style={styles.input}
        placeholder="Type to search..."
        value={searchTerm}
        onChangeText={setSearchTerm}
      /> */}

      {/* Professional Options */}
      {/* {filtered.length > 0 ? (
        filtered.map((pro) => (
          <TouchableOpacity
            key={pro.id}
            style={[
              styles.option,
              watch("professionalId") === pro.id && styles.optionSelected,
            ]}
            onPress={() => setValue("professionalId", pro.id)}
          >
            <Text>{`${pro.firstName} ${pro.lastName} (${pro.email})`}</Text>
          </TouchableOpacity>
        ))
      ) : (
        <Text style={styles.noData}>No professionals found</Text>
      )} */}

      {/* Validation Error */}
      {/* {errors.professionalId && (
        <Text style={styles.error}>{errors.professionalId.message}</Text>
      )} */}

      <View style={styles.field}>
        <Text style={styles.label}>Select Professional *</Text>

        {/* Dropdown button */}
        <TouchableOpacity
          style={styles.dropdown}
          onPress={() => setOpen(true)}
        >
          {/* <Text>
            {watch("professionalId")
              ? professionals.find(p => p.id === watch("professionalId"))?.firstName
              : "Select professional"}
          </Text> */}
          <Text>
            {(() => {
              const selected = professionals.find(
                p => p.id === watch("professionalId")
              );
              return selected
                ? `${selected.firstName} ${selected.lastName} (${selected.email})`
                : "Select professional";
            })()}
          </Text>
        </TouchableOpacity>

        {/* Validation error */}
        {errors.professionalId && (
          <Text style={styles.error}>{errors.professionalId.message}</Text>
        )}
      </View>

      <Modal visible={open} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>

            {/* Search */}
            <TextInput
              style={styles.input}
              placeholder="Search by name or email..."
              value={searchTerm}
              onChangeText={setSearchTerm}
            />

            {/* Options */}
            <FlatList
              data={filtered}
              keyExtractor={(item) => item.id}
              ListEmptyComponent={<Text>No professionals found</Text>}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.option}
                  onPress={() => {
                    setValue("professionalId", item.id);
                    setOpen(false);
                    setSearchTerm("");
                  }}
                >
                  <Text>
                    {item.firstName} {item.lastName} ({item.email})
                  </Text>                             
                </TouchableOpacity>
              )}
            />

            <TouchableOpacity onPress={() => setOpen(false)}>
              <Text style={{ color: "red", marginTop: 10 }}>Close</Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

      {/* Submit Button */}
      <TouchableOpacity
        style={[styles.button, isSubmitting && { opacity: 0.6 }]}
        onPress={handleSubmit(onSubmit)}
        disabled={isSubmitting}
      >
        <Text style={styles.buttonText}>Send Request</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ProfessionalRequestForm;
const styles = StyleSheet.create({
  container: { backgroundColor: "#fff", padding: 16, borderRadius: 10 },
  label: { fontSize: 14, fontWeight: "600", marginBottom: 8 },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  option: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 6,
    marginBottom: 8,
  },
  optionSelected: { borderColor: "#2563EB", backgroundColor: "#e0e7ff" },
  noData: { fontSize: 14, color: "#555", marginVertical: 8 },
  error: { color: "red", fontSize: 12, marginBottom: 8 },
  button: {
    backgroundColor: "#2563EB",
    paddingVertical: 12,
    borderRadius: 6,
    alignItems: "center",
    marginTop: 12,
  },
  buttonText: { color: "#fff", fontWeight: "600" },
  field: {
    marginBottom: 12,
  },
  // label: {
  //   fontSize: 13,
  //   color: "#555",
  //   marginBottom: 4,
  // },
  // pickerWrapper: {
  //   borderWidth: 1,
  //   borderColor: "#ddd",
  //   borderRadius: 6,
  // },
  dropdown: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    padding: 12,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    padding: 20,
  },

  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
    maxHeight: "70%",
  },
});
