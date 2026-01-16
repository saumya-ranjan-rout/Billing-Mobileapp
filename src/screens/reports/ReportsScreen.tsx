import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from "react-native";
import DashboardLayout from "../../layout/DashboardLayout";
import ReportGenerator from "./ReportGenerator";
import ReportHistory from "./ReportHistory";
import ReportViewer from "./ReportViewer";
import { Report } from "../../types/report";

const ReportsScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"generate" | "history">("generate");
  const [viewingReport, setViewingReport] = useState<Report | null>(null);
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  const handleReportGenerated = () => {
    setActiveTab("history");
  };

  const handleViewReport = (report: Report) => {
    setViewingReport(report);
    setIsViewerOpen(true);
  };

  const handleCloseViewer = () => {
    setIsViewerOpen(false);
    setViewingReport(null);
  };

  return (
    <DashboardLayout>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Compliance Reports</Text>
            <Text style={styles.subtitle}>
              Generate GST, Income Tax, and other reports
            </Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === "generate" && styles.activeTab,
            ]}
            onPress={() => setActiveTab("generate")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "generate" && styles.activeTabText,
              ]}
            >
              Generate Report
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.tabButton,
              activeTab === "history" && styles.activeTab,
            ]}
            onPress={() => setActiveTab("history")}
          >
            <Text
              style={[
                styles.tabText,
                activeTab === "history" && styles.activeTabText,
              ]}
            >
              Report History
            </Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        {activeTab === "generate" && (
          <ReportGenerator onReportGenerated={handleReportGenerated} />
        )}

        {activeTab === "history" && (
          <ReportHistory onViewReport={handleViewReport} />
        )}

        {/* <View style={{ flex: 1 }}>
          {activeTab === "generate" && (
            <ReportGenerator onReportGenerated={handleReportGenerated} />
          )}

          {activeTab === "history" && (
            <ReportHistory onViewReport={handleViewReport} />
          )}
        </View> */}

        {/* Report Viewer Modal */}
        <Modal
          visible={isViewerOpen}
          animationType="slide"
          transparent
          onRequestClose={handleCloseViewer}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>              
              {/* HEADER */}
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {viewingReport?.name || 'Report Viewer'}
                </Text>

                <TouchableOpacity onPress={handleCloseViewer}>
                  <Text style={styles.closeBtn}>✕</Text>
                </TouchableOpacity>
              </View>
              {/* Divider */}
              <View style={styles.divider} />

              {viewingReport && (
                <ReportViewer
                  report={viewingReport}
                  onClose={handleCloseViewer}
                />
              )}
            </View>
          </View>
        </Modal>
      </View>
    </DashboardLayout>
  );
};

export default ReportsScreen;



const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },

  header: {
    marginBottom: 16,
  },

  title: {
    fontSize: 22,
    fontWeight: "700",
  },

  subtitle: {
    fontSize: 13,
    color: "#6b7280",
    marginTop: 4,
  },

  tabContainer: {
    flexDirection: "row",
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e5e7eb",
  },

  tabButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginRight: 12,
  },

  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6b7280",
  },

  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: "#2563EB",
  },

  activeTabText: {
    color: "#2563EB",
  },

  // modalOverlay: {
  //   flex: 1,
  //   backgroundColor: "rgba(0,0,0,0.5)",
  //   justifyContent: "center",
  //   padding: 16,
  // },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    // justifyContent: "flex-end", // ✅ NOT center
    justifyContent: "center",
  },

  // modalContent: {
  //   backgroundColor: "#fff",
  //   borderRadius: 10,
  //   padding: 16,
  //   maxHeight: "90%",
  // },

  modalContent: {
    backgroundColor: "#fff",
    // borderTopLeftRadius: 12,
    // borderTopRightRadius: 12,
    borderRadius: 10,
    padding: 16,
    height: "90%",          // ✅ FIXED HEIGHT
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  closeBtn: {
    fontSize: 15,
    fontWeight: '600',
    color: '#9CA3AF', // ✅ gray color
  },

  divider: {
    height: 1,
    backgroundColor: '#E5E7EB', // light gray line
    marginVertical: 12,
  },
});
