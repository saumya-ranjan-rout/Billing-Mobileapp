import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import Toast from "react-native-toast-message";

import { Report, ReportStatus } from "../../types/report";
import { useReportService } from "../../hooks/useReportService";

interface ReportViewerProps {
  report: Report;
  onClose: () => void;
}

const ReportViewer: React.FC<ReportViewerProps> = ({ report, onClose }) => {
  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { getReportData, downloadReport } = useReportService();

  useEffect(() => {
    loadReportData();
  }, [report.id]);

  const loadReportData = async () => {
    try {
      setLoading(true);
      const response = await getReportData(report.id);

      // If report is a file
      if (response instanceof Blob || response instanceof ArrayBuffer) {
        console.warn("Report returned as file, no preview possible.");
        setReportData(null);
        return;
      }

      setReportData(response.data || response);
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: error?.message || "Failed to load report",
      });
      setReportData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (report.status !== ReportStatus.COMPLETED) {
      Alert.alert("Not Ready", "Report is not ready for download");
      return;
    }
    try {
      await downloadReport(report.id, report.name, report.format);
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: error?.message || "Failed to download report",
      });
    }
  };

  const renderSummary = (data: any) => {
    if (!data?.summary) return null;

    const summaryItems = Object.entries(data.summary).filter(
      ([, value]) => typeof value === "number" || typeof value === "string"
    );

    if (summaryItems.length === 0) return null;

    return (
      <View style={styles.summaryContainer}>
        {summaryItems.map(([key, value], index) => {
          let displayValue = typeof value === "number" ? `₹${value.toLocaleString()}` : value;
          return (
            <View key={index} style={styles.summaryBox}>
              <Text style={styles.summaryLabel}>
                {key.replace(/([A-Z])/g, " $1").toLowerCase()}
              </Text>
              <Text style={styles.summaryValue}>{displayValue}</Text>
            </View>
          );
        })}
      </View>
    );
  };

  const renderDataTable = (data: any[], title: string) => {
    if (!data || data.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.tableTitle}>
            {title} (0)
          </Text>
          <Text style={styles.emptyText}>No data available</Text>
        </View>
      );
    }

    const columns = Object.keys(data[0]).filter(
      (key) => !key.toLowerCase().includes("id") && !key.toLowerCase().includes("metadata")
    );

    return (
      <View style={styles.tableContainer}>
        <Text style={styles.tableTitle}>
          {title} ({data.length})
        </Text>
        <ScrollView horizontal>
          <View>
            {/* Header */}
            <View style={styles.tableRow}>
              {columns.map((col, i) => (
                <Text key={i} style={[styles.tableCell, styles.tableHeader]}>
                  {col.replace(/([A-Z])/g, " $1")}
                </Text>
              ))}
            </View>

            {/* Data */}
            {data.slice(0, 50).map((row, rowIndex) => (
              <View key={rowIndex} style={styles.tableRow}>
                {columns.map((col, colIndex) => (
                  <Text key={colIndex} style={styles.tableCell}>
                    {typeof row[col] === "number"
                      ? (col.toLowerCase().includes("amount") ||
                        col.toLowerCase().includes("value") ||
                        col.toLowerCase().includes("rate"))
                        ? `₹${row[col].toLocaleString()}`
                        : row[col].toLocaleString()
                      : row[col] || "-"}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
        {data.length > 50 && (
          <Text style={styles.showingText}>
            Showing first 50 of {data.length} records
          </Text>
        )}
      </View>
    );
  };

  const renderGenericReport = (data: any) => {
    if (!data) return <Text>No structured data available</Text>;

    return (
      <View style={styles.section}>
        {renderSummary(data)}
        {Object.keys(data).map((key) => {
          if (Array.isArray(data[key]) && data[key].length > 0) {
            return (
              <View key={key}>
                {renderDataTable(data[key], key.replace(/([A-Z])/g, " $1"))}
              </View>
            );
          }
          return null;
        })}
      </View>
    );
  };

  const renderReportContent = () => {
    if (loading) {
      return (
        <View style={styles.center}>
          <ActivityIndicator />
          <Text>Loading report data...</Text>
        </View>
      );
    }

    if (!reportData) {
      return (
        <View style={styles.noPreview}>
          <Text style={styles.noPreviewTitle}>Preview Not Available</Text>
          <Text style={styles.noPreviewText}>
            Preview is not available for this report. Please download the report to view the contents.
          </Text>
        </View>
      );
    }

    return renderGenericReport(reportData);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>{report.name}</Text>
          <Text style={styles.meta}>
            Generated on {new Date(report.generatedAt || report.createdAt).toLocaleDateString()}
            {report.recordCount && ` • ${report.recordCount.toLocaleString()} records`}
            {report.status && ` • Status: ${report.status}`}
          </Text>
        </View>
        <View style={styles.headerButtons}>
          <TouchableOpacity style={styles.button} onPress={handleDownload} disabled={report.status !== ReportStatus.COMPLETED}>
            <Text style={styles.buttonText}>Download</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={onClose}>
            <Text style={styles.buttonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <ScrollView style={styles.content}>{renderReportContent()}</ScrollView>
    </View>
  );
};

export default ReportViewer;



const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    flexDirection: "row",
    padding: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
    alignItems: "center",
  },
  title: { fontSize: 18, fontWeight: "600" },
  meta: { fontSize: 12, color: "#555", marginTop: 4 },
  headerButtons: { flexDirection: "row", gap: 8, marginLeft: 12 },
  button: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: 6,
    borderColor: "#ccc",
  },
  buttonText: { fontSize: 13 },
  content: { padding: 12 },
  center: { alignItems: "center", marginTop: 40 },
  noPreview: { padding: 24, alignItems: "center" },
  noPreviewTitle: { fontSize: 16, fontWeight: "600" },
  noPreviewText: { fontSize: 13, color: "#666", marginTop: 6, textAlign: "center" },
  summaryContainer: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 12 },
  summaryBox: { backgroundColor: "#f3f4f6", padding: 12, borderRadius: 8, width: 140 },
  summaryLabel: { fontSize: 12, color: "#555", textTransform: "capitalize" },
  summaryValue: { fontSize: 16, fontWeight: "600", marginTop: 4 },
  tableContainer: { marginBottom: 16 },
  tableTitle: { fontWeight: "600", marginBottom: 8 },
  tableRow: { flexDirection: "row" },
  tableCell: { padding: 8, borderWidth: 0.5, borderColor: "#ddd" },
  tableHeader: { backgroundColor: "#f9fafb", fontWeight: "600" },
  showingText: { textAlign: "center", fontSize: 12, color: "#555", marginTop: 4 },
  emptyContainer: { alignItems: "center", marginVertical: 12 },
  emptyText: { color: "#666" },
  section: { marginBottom: 16 },
});
