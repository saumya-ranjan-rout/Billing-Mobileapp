import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import Toast from "react-native-toast-message";

import { ReportType, ReportFormat, ReportFilters } from "../../types/report";
import { useReportService } from "../../hooks/useReportService";

interface ReportGeneratorProps {
  onReportGenerated?: (reportId: string) => void;
}

const ReportGenerator: React.FC<ReportGeneratorProps> = ({
  onReportGenerated,
}) => {
  const [selectedReport, setSelectedReport] = useState<ReportType>(
    ReportType.GSTR1_OUTWARD_SUPPLIES
  );
  const [selectedFormat, setSelectedFormat] = useState<ReportFormat>(
    ReportFormat.EXCEL
  );
  const [filters, setFilters] = useState<ReportFilters>({
    fromDate: new Date(
      new Date().getFullYear(),
      new Date().getMonth(),
      1
    )
      .toISOString()
      .split("T")[0],
    toDate: new Date().toISOString().split("T")[0],
  });

  const { generateReport, loading } = useReportService();

  const reportTypes = [
    { value: ReportType.GSTR1_OUTWARD_SUPPLIES, label: "GSTR-1 Outward Supplies" },
    { value: ReportType.GSTR3B_SUMMARY, label: "GSTR-3B Summary" },
    { value: ReportType.SALES_REGISTER, label: "Sales Register" },
    { value: ReportType.PURCHASE_REGISTER, label: "Purchase Register" },
    { value: ReportType.HSN_SUMMARY, label: "HSN Summary" },
    { value: ReportType.TDS_REPORT, label: "TDS Report" },
    { value: ReportType.AUDIT_TRAIL, label: "Audit Trail" },
  ];

  const formatOptions = [
    { value: ReportFormat.EXCEL, label: "Excel (.xlsx)" },
    { value: ReportFormat.PDF, label: "PDF (.pdf)" },
    { value: ReportFormat.CSV, label: "CSV (.csv)" },
    { value: ReportFormat.JSON, label: "JSON (.json)" },
  ];

  const handleGenerate = async () => {
    try {
      const report = await generateReport({
        type: selectedReport,
        format: selectedFormat,
        filters,
      });

      Toast.show({
        type: "success",
        text1: `Report "${report.name}" is being generated`,
      });

      onReportGenerated?.(report.id);
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: error?.message || "Failed to generate report",
      });
    }
  };

  const resetFilters = () => {
    setFilters({
      fromDate: new Date(
        new Date().getFullYear(),
        new Date().getMonth(),
        1
      )
        .toISOString()
        .split("T")[0],
      toDate: new Date().toISOString().split("T")[0],
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Generate New Report</Text>

      {/* Report Type */}
      <View style={styles.field}>
        <Text style={styles.label}>Report Type</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={selectedReport}
            onValueChange={(value) =>
              setSelectedReport(value as ReportType)
            }
          >
            {reportTypes.map((r) => (
              <Picker.Item key={r.value} label={r.label} value={r.value} />
            ))}
          </Picker>
        </View>
      </View>

      {/* Output Format */}
      <View style={styles.field}>
        <Text style={styles.label}>Output Format</Text>
        <View style={styles.pickerWrapper}>
          <Picker
            selectedValue={selectedFormat}
            onValueChange={(value) =>
              setSelectedFormat(value as ReportFormat)
            }
          >
            {formatOptions.map((f) => (
              <Picker.Item key={f.value} label={f.label} value={f.value} />
            ))}
          </Picker>
        </View>
      </View>

      {/* Dates */}
      <View style={styles.row}>
        <View style={styles.half}>
          <Text style={styles.label}>From Date</Text>
          <TextInput
            style={styles.input}
            value={filters.fromDate}
            onChangeText={(text) =>
              setFilters((prev) => ({ ...prev, fromDate: text }))
            }
            placeholder="YYYY-MM-DD"
          />
        </View>

        <View style={styles.half}>
          <Text style={styles.label}>To Date</Text>
          <TextInput
            style={styles.input}
            value={filters.toDate}
            onChangeText={(text) =>
              setFilters((prev) => ({ ...prev, toDate: text }))
            }
            placeholder="YYYY-MM-DD"
          />
        </View>
      </View>

      {/* Description */}
      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>Report Description</Text>
        <Text style={styles.infoText}>
          {getReportDescription(selectedReport)}
        </Text>
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.outlineButton} onPress={resetFilters}>
          <Text style={styles.outlineText}>Reset Filters</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.primaryButton}
          onPress={handleGenerate}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryText}>Generate Report</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const getReportDescription = (reportType: ReportType): string => {
  const descriptions: Partial<Record<ReportType, string>> = {
    [ReportType.GSTR1_OUTWARD_SUPPLIES]:
      "Detailed report of all outward supplies for GST return filing.",
    [ReportType.GSTR3B_SUMMARY]:
      "Monthly return summary showing tax liability and ITC.",
    [ReportType.SALES_REGISTER]:
      "Comprehensive sales transaction register with GST breakup.",
    [ReportType.PURCHASE_REGISTER]:
      "Complete purchase records with vendor and ITC details.",
    [ReportType.HSN_SUMMARY]:
      "HSN/SAC wise summary for GST reporting.",
    [ReportType.TDS_REPORT]:
      "TDS report with section-wise breakdown.",
    [ReportType.AUDIT_TRAIL]:
      "Complete audit trail of system activities.",
  };

  return (
    descriptions[reportType] ||
    "Generate detailed compliance report for the selected period."
  );
};

export default ReportGenerator;

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
  },
  field: {
    marginBottom: 12,
  },
  label: {
    fontSize: 13,
    color: "#555",
    marginBottom: 4,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
  },
  row: {
    flexDirection: "row",
    gap: 12,
  },
  half: {
    flex: 1,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 6,
    padding: 10,
  },
  infoBox: {
    backgroundColor: "#f5f5f5",
    padding: 12,
    borderRadius: 6,
    marginTop: 16,
  },
  infoTitle: {
    fontWeight: "600",
    marginBottom: 4,
  },
  infoText: {
    fontSize: 13,
    color: "#555",
  },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 20,
  },
  outlineButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
  },
  outlineText: {
    color: "#333",
  },
  primaryButton: {
    backgroundColor: "#2563eb",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  primaryText: {
    color: "#fff",
    fontWeight: "600",
  },
});
