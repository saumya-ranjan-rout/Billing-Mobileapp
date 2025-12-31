import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import Toast from "react-native-toast-message";

import { Report, ReportStatus, ReportType } from "../../types/report";
import { useReportService } from "../../hooks/useReportService";

interface ReportHistoryProps {
  onViewReport: (report: Report) => void;
}

const ReportHistory: React.FC<ReportHistoryProps> = ({ onViewReport }) => {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const { getReportHistory, downloadReport } = useReportService();

  useEffect(() => {
    fetchReports();
  }, [pagination.page]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await getReportHistory(
        pagination.page,
        pagination.limit
      );
      setReports(response.data);
      setPagination((prev) => ({ ...prev, ...response.pagination }));
    } catch (error: any) {
      Toast.show({
        type: "error",
        text1: error?.message || "Failed to fetch reports",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (report: Report) => {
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

  const getStatusStyle = (status: ReportStatus) => {
    switch (status) {
      case ReportStatus.PENDING:
        return styles.statusPending;
      case ReportStatus.GENERATING:
        return styles.statusGenerating;
      case ReportStatus.COMPLETED:
        return styles.statusCompleted;
      case ReportStatus.FAILED:
        return styles.statusFailed;
      default:
        return {};
    }
  };

  const getTypeLabel = (type: ReportType): string => {
    const map: Partial<Record<ReportType, string>> = {
      [ReportType.GSTR1_OUTWARD_SUPPLIES]: "GSTR-1",
      [ReportType.GSTR3B_SUMMARY]: "GSTR-3B",
      [ReportType.SALES_REGISTER]: "Sales Register",
      [ReportType.PURCHASE_REGISTER]: "Purchase Register",
      [ReportType.HSN_SUMMARY]: "HSN Summary",
      [ReportType.TDS_REPORT]: "TDS Report",
      [ReportType.AUDIT_TRAIL]: "Audit Trail",
      [ReportType.GSTR2B_PURCHASE_RECONCILIATION]: "GSTR-2B Reconciliation",
      [ReportType.E_INVOICE_REGISTER]: "E-Invoice Register",
      [ReportType.E_WAY_BILL_REGISTER]: "E-Way Bill Register",
      [ReportType.GSTR9_ANNUAL_RETURN]: "GSTR-9 Annual Return",
      [ReportType.GSTR9C_RECONCILIATION]: "GSTR-9C Reconciliation",
    };

    return map[type] ?? type;
  };

  const renderItem = ({ item }: { item: Report }) => (
    <View style={styles.card}>
      <View style={styles.rowBetween}>
        <View>
          <Text style={styles.reportName}>{item.name}</Text>
          <Text style={styles.reportType}>{getTypeLabel(item.type)}</Text>
        </View>

        <View style={[styles.statusBadge, getStatusStyle(item.status)]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        <Text style={styles.metaText}>
          Created: {new Date(item.createdAt).toLocaleDateString()}
        </Text>
        <Text style={styles.metaText}>
          Records: {item.recordCount ? item.recordCount.toLocaleString() : "-"}
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[
            styles.outlineButton,
            item.status !== ReportStatus.COMPLETED && styles.disabled,
          ]}
          onPress={() => onViewReport(item)}
          disabled={item.status !== ReportStatus.COMPLETED}
        >
          <Text style={styles.outlineText}>View</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.outlineButton,
            item.status !== ReportStatus.COMPLETED && styles.disabled,
          ]}
          onPress={() => handleDownload(item)}
          disabled={item.status !== ReportStatus.COMPLETED}
        >
          <Text style={styles.outlineText}>Download</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  if (loading && reports.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator />
        <Text>Loading reports...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Report History</Text>
        <TouchableOpacity
          style={styles.refreshButton}
          onPress={fetchReports}
          disabled={loading}
        >
          <Text style={styles.refreshText}>
            {loading ? "Refreshing..." : "Refresh"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* List */}
      <FlatList
        data={reports}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No reports generated yet</Text>
        }
      />

      {/* Pagination */}
      {pagination.pages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity
            disabled={pagination.page === 1}
            onPress={() =>
              setPagination((p) => ({ ...p, page: p.page - 1 }))
            }
          >
            <Text
              style={[
                styles.pageBtn,
                pagination.page === 1 && styles.disabledText,
              ]}
            >
              Prev
            </Text>
          </TouchableOpacity>

          <Text style={styles.pageInfo}>
            Page {pagination.page} / {pagination.pages}
          </Text>

          <TouchableOpacity
            disabled={pagination.page === pagination.pages}
            onPress={() =>
              setPagination((p) => ({ ...p, page: p.page + 1 }))
            }
          >
            <Text
              style={[
                styles.pageBtn,
                pagination.page === pagination.pages &&
                  styles.disabledText,
              ]}
            >
              Next
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default ReportHistory;



const styles = StyleSheet.create({
  container: {
    backgroundColor: "#fff",
    padding: 12,
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
  },
  refreshButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderRadius: 6,
    borderColor: "#ccc",
  },
  refreshText: {
    fontSize: 13,
  },
  card: {
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  reportName: {
    fontWeight: "600",
  },
  reportType: {
    fontSize: 12,
    color: "#666",
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  metaText: {
    fontSize: 12,
    color: "#555",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: "500",
  },
  statusPending: {
    backgroundColor: "#FEF3C7",
  },
  statusGenerating: {
    backgroundColor: "#DBEAFE",
  },
  statusCompleted: {
    backgroundColor: "#DCFCE7",
  },
  statusFailed: {
    backgroundColor: "#FEE2E2",
  },
  actions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 10,
  },
  outlineButton: {
    borderWidth: 1,
    borderColor: "#ccc",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  outlineText: {
    fontSize: 13,
  },
  disabled: {
    opacity: 0.5,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 10,
    alignItems: "center",
  },
  pageBtn: {
    fontSize: 14,
    color: "#2563eb",
  },
  disabledText: {
    color: "#aaa",
  },
  pageInfo: {
    fontSize: 13,
  },
  center: {
    alignItems: "center",
    marginTop: 40,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 30,
    color: "#666",
  },
});
