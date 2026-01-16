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

import { Report, GSTR1ReportData, ReportType, ReportStatus, GSTR3BReportData, SalesRegisterReportData } from "../../types/report";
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
          // let displayValue = typeof value === "number" ? `₹${value.toLocaleString()}` : value;
          let displayValue: string;

          if (typeof value === "number") {
            displayValue =
              key.toLowerCase().includes("amount") ||
                key.toLowerCase().includes("value")
                ? `₹${value.toLocaleString()}`
                : value.toLocaleString();
          } else if (typeof value === "string") {
            displayValue = value;
          } else {
            displayValue = "-";
          }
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

  // const renderDataTable = (data: any[], title: string) => {
  //   if (!data || data.length === 0) {
  //     return (
  //       <View style={styles.emptyContainer}>
  //         <Text style={styles.tableTitle}>
  //           {title} (0)
  //         </Text>
  //         <Text style={styles.emptyText}>No data available</Text>
  //       </View>
  //     );
  //   }

  //   const columns = Object.keys(data[0]).filter(
  //     (key) => !key.toLowerCase().includes("id") && !key.toLowerCase().includes("metadata")
  //   );

  //   return (
  //     <View style={styles.tableContainer}>
  //       <Text style={styles.tableTitle}>
  //         {title} ({data.length})
  //       </Text>
  //       <ScrollView horizontal>
  //         <View>
  //           {/* Header */}
  //           <View style={styles.tableRow}>
  //             {columns.map((col, i) => (
  //               <Text key={i} style={[styles.tableCell, styles.tableHeader]}>
  //                 {col.replace(/([A-Z])/g, " $1")}
  //               </Text>
  //             ))}
  //           </View>

  //           {/* Data */}
  //           {data.slice(0, 50).map((row, rowIndex) => (
  //             <View key={rowIndex} style={styles.tableRow}>
  //               {columns.map((col, colIndex) => (
  //                 <Text key={colIndex} style={styles.tableCell}>
  //                   {typeof row[col] === "number"
  //                     ? (col.toLowerCase().includes("amount") ||
  //                       col.toLowerCase().includes("value") ||
  //                       col.toLowerCase().includes("rate"))
  //                       ? `₹${row[col].toLocaleString()}`
  //                       : row[col].toLocaleString()
  //                     : row[col] || "-"}
  //                 </Text>
  //               ))}
  //             </View>
  //           ))}
  //         </View>
  //       </ScrollView>
  //       {data.length > 50 && (
  //         <Text style={styles.showingText}>
  //           Showing first 50 of {data.length} records
  //         </Text>
  //       )}
  //     </View>
  //   );
  // };

  const COLUMN_WIDTH = 120; // 👈 important

  const renderDataTable = (data: any[], title: string) => {
    if (!data || data.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.tableTitle}>{title} (0)</Text>
          <Text style={styles.emptyText}>No data available</Text>
        </View>
      );
    }

    const columns = Object.keys(data[0]).filter(
      (key) =>
        !key.toLowerCase().includes("id") &&
        !key.toLowerCase().includes("metadata")
    );

    return (
      <View style={styles.tableContainer}>
        <Text style={styles.tableTitle}>
          {title} ({data.length})
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator>
          <View>
            {/* HEADER */}
            <View style={styles.tableRow}>
              {columns.map((col, i) => (
                <Text
                  key={i}
                  style={[styles.cell, styles.headerCell, { textTransform: "uppercase" }]}
                >
                  {col.replace(/([A-Z])/g, " $1")}
                </Text>
              ))}
            </View>

            {/* ROWS */}
            {data.slice(0, 50).map((row, rowIndex) => (
              <View key={rowIndex} style={styles.tableRow}>
                {columns.map((col, colIndex) => {
                  const value = row[col];
                  const display =
                    typeof value === "number"
                      ? col.toLowerCase().includes("amount") ||
                        col.toLowerCase().includes("value") ||
                        col.toLowerCase().includes("rate")
                        ? `₹${value.toLocaleString()}`
                        : value.toLocaleString()
                      : value || "-";

                  return (
                    <Text key={colIndex} style={styles.cell}>
                      {display}
                    </Text>
                  );
                })}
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

  const renderGSTR1Report = (data: GSTR1ReportData) => {
    return (
      <View style={styles.container}>
        {renderSummary(data)}
        {renderDataTable(data.b2bInvoices || [], "B2B Invoices")}
        {renderDataTable(data.b2cInvoices || [], "B2C Invoices")}

        {data.hsnSummary &&
          renderDataTable(Object.values(data.hsnSummary), "HSN Summary")}
      </View>
    );
  };

  const renderGSTR3BReport = (data: GSTR3BReportData) => {
    return (
      <View style={styles.container}>
        {renderSummary(data)}

        {data.taxLiability &&
          renderDataTable([data.taxLiability], "Tax Liability")}

        {data.itcDetails &&
          renderDataTable([data.itcDetails], "ITC Details")}
      </View>
    );
  };

  const renderSalesRegisterReport = (data: any) => {
    const rows = data?.records || [];

    if (rows.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            No sales data available for this report
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.container}>
        {renderSummary({ summary: data.summary })}
        {renderDataTable(rows, "Sales Records")}
      </View>
    );
  };

  const renderTDSReport = (data: any) => {
    if (!data || !data.sections) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No TDS data available</Text>
        </View>
      );
    }

    const sectionKeys = Object.keys(data.sections);

    return (
      <View style={styles.container}>
        {/* 🔹 Summary */}
        {renderSummary({ summary: data.summary })}

        {/* 🔹 Each TDS section */}
        {sectionKeys.map((sectionKey) => {
          const section = data.sections[sectionKey];

          return (
            <View key={sectionKey} style={styles.subSection}>
              <Text style={styles.subSectionTitle}>
                Section {section.section} – {section.description}
              </Text>

              {/* Section summary */}
              {renderDataTable(
                [
                  {
                    totalAmount: section.totalAmount,
                    tdsAmount: section.tdsAmount,
                    rate: section.rate,
                  },
                ],
                `Section ${section.section} Summary`
              )}

              {/* Transactions */}
              {renderDataTable(
                section.transactions,
                `Transactions (${section.section})`
              )}
            </View>
          );
        })}
      </View>
    );
  };

  // const renderGenericReport = (data: any) => {
  //   if (!data) return <Text>No structured data available</Text>;

  //   return (
  //     <View style={styles.section}>
  //       {renderSummary(data)}
  //       {/* {Object.keys(data).map((key) => {
  //         if (Array.isArray(data[key]) && data[key].length > 0) {
  //           return (
  //             <View key={key}>
  //               {renderDataTable(data[key], key.replace(/([A-Z])/g, " $1"))}
  //             </View>
  //           );
  //         }
  //         return null;
  //       })} */}
  //       {Object.keys(data).map((key) => {
  //         const value = data[key];

  //         // Case 1: Array
  //         if (Array.isArray(value) && value.length > 0) {
  //           return (
  //             <View key={key}>
  //               {renderDataTable(value, key.replace(/([A-Z])/g, " $1"))}
  //             </View>
  //           );
  //         }

  //         // Case 2: Object (HSN Summary)
  //         if (
  //           typeof value === "object" &&
  //           value !== null &&
  //           !Array.isArray(value) &&
  //           Object.keys(value).length > 0
  //         ) {
  //           return (
  //             <View key={key}>
  //               {renderDataTable(
  //                 Object.values(value),
  //                 key.replace(/([A-Z])/g, " $1")
  //               )}
  //             </View>
  //           );          
  //         }

  //         return null;
  //       })}
  //     </View>
  //   );
  // };

  const renderGenericReport = (data: any) => {
    if (!data) return null;

    const sections: React.ReactNode[] = [];

    // Summary section
    if (data.summary) {
      sections.push(
        <View key="summary" style={styles.section}>
          <Text style={styles.sectionTitle}>Summary</Text>
          {renderSummary(data)}
        </View>
      );
    }

    // Loop through data keys
    Object.keys(data).forEach((key) => {
      const value = data[key];
      const title = key.replace(/([A-Z])/g, " $1").trim();

      // Array data
      if (Array.isArray(value) && value.length > 0) {
        sections.push(
          <View key={key} style={styles.section}>
            {renderDataTable(value, title)}
          </View>
        );
      }

      // Object data (like hsnSummary)
      else if (
        typeof value === "object" &&
        value !== null &&
        !Array.isArray(value)
      ) {
        const arrayData = Object.values(value);

        if (arrayData.length > 0) {
          sections.push(
            <View key={key} style={styles.section}>
              {renderDataTable(arrayData, title)}
            </View>
          );
        }
      }
    });

    return sections.length > 0 ? (
      <View style={styles.container}>{sections}</View>
    ) : (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>
          No structured data available for preview
        </Text>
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

    // Same switch-case logic as web
    switch (report.type) {
      case ReportType.GSTR1_OUTWARD_SUPPLIES:
        return renderGSTR1Report(reportData);

      case ReportType.GSTR3B_SUMMARY:
        return renderGSTR3BReport(reportData);

      case ReportType.SALES_REGISTER:
        return renderSalesRegisterReport(reportData);

      case ReportType.TDS_REPORT:
        return renderTDSReport(reportData);

      case ReportType.PURCHASE_REGISTER:
      case ReportType.GSTR2B_PURCHASE_RECONCILIATION:
      case ReportType.E_INVOICE_REGISTER:
      case ReportType.E_WAY_BILL_REGISTER:
      case ReportType.HSN_SUMMARY:
      case ReportType.GSTR9_ANNUAL_RETURN:
      case ReportType.GSTR9C_RECONCILIATION:
      case ReportType.RCM_REPORT:
      case ReportType.PROFIT_LOSS:
      case ReportType.BALANCE_SHEET:
      case ReportType.FORM26AS_RECONCILIATION:
      case ReportType.DEPRECIATION_REGISTER:
      case ReportType.AUDIT_TRAIL:
      case ReportType.CASH_BANK_BOOK:
      case ReportType.LEDGER_REPORT:
      case ReportType.EXPENSE_CATEGORY:
      case ReportType.RECONCILIATION_SUMMARY:
        return renderGenericReport(reportData);

      default:
        return renderGenericReport(reportData);
    }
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
          {/* <TouchableOpacity style={styles.button} onPress={onClose}>
            <Text style={styles.buttonText}>Close</Text>
          </TouchableOpacity> */}
        </View>
      </View>

      {/* Content */}
      <ScrollView style={styles.content}>{renderReportContent()}</ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={{ flex: 1 }}>
          <Text style={styles.meta}>Report ID: {report.id} • Type: {report.type}</Text>
        </View>
        <View style={styles.footerButtons}>
          <TouchableOpacity style={styles.button} onPress={onClose}>
            <Text style={styles.buttonText}>Close</Text>
          </TouchableOpacity>
        </View>
      </View>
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

  // tableContainer: { marginBottom: 16 },
  // tableTitle: { fontWeight: "600", marginBottom: 8 },
  // tableRow: { flexDirection: "row" },
  // tableCell: { padding: 8, borderWidth: 0.5, borderColor: "#ddd" },
  // tableHeader: { backgroundColor: "#f9fafb", fontWeight: "600" },
  // showingText: { textAlign: "center", fontSize: 12, color: "#555", marginTop: 4 },
  // emptyContainer: { alignItems: "center", marginVertical: 12 },
  // emptyText: { color: "#666" },
  tableContainer: {
    marginTop: 16,
  },

  tableTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },

  tableRow: {
    flexDirection: "row",
  },

  cell: {
    width: 120,              // 👈 MUST MATCH HEADER
    paddingVertical: 6,
    paddingHorizontal: 6,
    fontSize: 12,
    color: "#111827",
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
  },

  headerCell: {
    fontWeight: "600",
    fontSize: 12,
    color: "#6B7280",
    backgroundColor: "#F9FAFB",
    borderBottomWidth: 1,
    borderBottomColor: "#D1D5DB",
  },

  emptyContainer: {
    alignItems: "center",
    paddingVertical: 24,
  },

  emptyText: {
    color: "#9CA3AF",
    fontSize: 14,
  },

  showingText: {
    marginTop: 6,
    textAlign: "center",
    fontSize: 12,
    color: "#6B7280",
  },

  section: { marginBottom: 16 },
  footer: {
    flexDirection: "row",
    padding: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
    alignItems: "center",
  },
  footerButtons: { flexDirection: "row", gap: 8, marginLeft: 12 },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },
  subSection: {
    marginBottom: 16,
  },
  subSectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },
});
