import { useState, useCallback } from 'react';
import { useApi } from './useApi';
import { Report, ReportType, ReportFormat, ReportFilters, ReportGenerationRequest, GSTR1ReportData, GSTR3BReportData, SalesRegisterReportData } from '../types/report';
import Toast from "react-native-toast-message";
import RNFS from "react-native-fs";
// for download notification
// import RNFetchBlob from "rn-fetch-blob";
import FileViewer from "react-native-file-viewer";
import { PermissionsAndroid, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from '@env'

interface UseReportServiceReturn {
  generateReport: (request: ReportGenerationRequest) => Promise<Report>;
  downloadReport: (reportId: string, reportName: string, format?: string) => Promise<void>; // ✅ updated
  getReportHistory: (page?: number, limit?: number) => Promise<{
    data: Report[];
    pagination: any;
  }>;
  getReportData: (reportId: string) => Promise<any>;
  loading: boolean;
  error: string | null;
}


export const useReportService = (): UseReportServiceReturn => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { post, get, getBlob } = useApi<any>();


  const generateReport = useCallback(async (request: ReportGenerationRequest): Promise<Report> => {
    setLoading(true);
    setError(null);

    try {
      const response = await post('/reports/generate', request);
      // toast.success('Report generation started successfully');

      Toast.show({
        type: "success",
        text1: "Report generation started successfully",
      });
      return response;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to generate report';
      setError(errorMessage);
      // toast.error(errorMessage);
      Toast.show({
        type: "error",
        text1: errorMessage,
      });
      throw err;
    } finally {
      setLoading(false);
    }
  }, [post]);



  // const downloadReport = useCallback(
  //   async (reportId: string, reportName: string, format: string = "pdf"): Promise<void> => {
  //     setLoading(true);
  //     setError(null);

  //     try {
  //       const blob: Blob = await getBlob(`/reports/${reportId}/download`);

  //       // Detect type from blob or fallback to requested format
  //       let mimeType = "application/pdf";
  //       let extension = "pdf";

  //       if (format === "xlsx" || blob.type.includes("spreadsheetml")) {
  //         mimeType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
  //         extension = "xlsx";
  //       } else if (format === "csv" || blob.type.includes("csv")) {
  //         mimeType = "text/csv";
  //         extension = "csv";
  //       } else if (format === "json" || blob.type.includes("json")) {
  //         mimeType = "application/json";
  //         extension = "json";
  //       }

  //       // Create download
  //       const url = window.URL.createObjectURL(new Blob([blob], { type: mimeType }));
  //       const link = document.createElement("a");
  //       link.href = url;
  //       link.setAttribute("download", `${reportName}.${extension}`);
  //       document.body.appendChild(link);
  //       link.click();
  //       link.remove();
  //       window.URL.revokeObjectURL(url);

  //    //   toast.success(`Report downloaded successfully as ${extension.toUpperCase()}`);
  //       Toast.show({
  //               type: "success",
  //               text1: `Report downloaded successfully as ${extension.toUpperCase()}`,
  //             });
  //     } catch (err: any) {
  //       const errorMessage = err.message || "Failed to download report";
  //       setError(errorMessage);
  //      // toast.error(errorMessage);
  //         Toast.show({
  //               type: "error",
  //               text1: errorMessage,
  //             });
  //       throw err;
  //     } finally {
  //       setLoading(false);
  //     }
  //   },
  //   []
  // );

  const requestStoragePermission = async (): Promise<boolean> => {
    if (Platform.OS !== "android" || Platform.Version >= 33) {
      return true;
    }

    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE
    );

    return granted === PermissionsAndroid.RESULTS.GRANTED;
  };

  const downloadReportOld = useCallback(
    async (reportId: string, reportName: string, format: string = "pdf") => {
      setLoading(true);
      setError(null);

      try {
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) return;

        const token = await AsyncStorage.getItem("accessToken");

        const extensionMap: Record<string, string> = {
          excel: "xlsx",
          xlsx: "xlsx",
          pdf: "pdf",
          csv: "csv",
          json: "json",
        };

        const extension =
          extensionMap[format.replace(".", "").toLowerCase()] ?? "pdf";

        const safeName = reportName.replace(/[^a-zA-Z0-9_-]/g, "_");

        const path = `${RNFS.DownloadDirectoryPath}/${safeName}.${extension}`;
        // const path = `${RNFS.DocumentDirectoryPath}/${safeName}.${extension}`;

        const mimeType =
          extension === "xlsx"
            ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
            : extension === "pdf"
              ? "application/pdf"
              : extension === "csv"
                ? "text/csv"
                : "application/json";

        // ✅ Direct download (NO blob / NO base64)
        const result = await RNFS.downloadFile({
          fromUrl: `${API_BASE_URL}/reports/${reportId}/download`,
          toFile: path,
          headers: {
            Authorization: `Bearer ${token}`, // if needed
          },
        }).promise;

        console.log("RNFS result:", result);

        if (result.statusCode !== 200) {
          throw new Error("Download failed");
        }

        // ✅ Force correct MIME association
        await FileViewer.open(path, {
          showOpenWithDialog: true,
          // mimeType,
        });

        Toast.show({
          type: "success",
          text1: "Report downloaded successfully",
        });
      } catch (err: any) {
        console.log("Download error:", err);
        Toast.show({
          type: "error",
          text1: err.message || "Failed to download report",
        });
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const downloadReportPrev = async (
    reportId: string,
    reportName: string,
    format: string = "pdf"
  ): Promise<void> => {
    try {
      const hasPermission = await requestStoragePermission();
      if (!hasPermission) return;

      const token = await AsyncStorage.getItem("accessToken");

      // 1️⃣ Normalize extension
      const formatMap: Record<string, string> = {
        excel: "xlsx",
        xlsx: "xlsx",
        pdf: "pdf",
        csv: "csv",
        json: "json",
      };

      const extension = formatMap[format.toLowerCase()] ?? "pdf";

      // 2️⃣ Clean filename
      const safeName = reportName
        .replace(/\.(xlsx|xls|excel|pdf|csv|json)$/i, "")
        .replace(/[^a-zA-Z0-9_-]/g, "_");

      // 3️⃣ Final file path
      const filePath =
        Platform.OS === "android"
          ? `${RNFS.DownloadDirectoryPath}/${safeName}.${extension}`
          : `${RNFS.DocumentDirectoryPath}/${safeName}.${extension}`;

      // 4️⃣ DIRECT DOWNLOAD (NO BLOB / NO BASE64)
      const downloadUrl = `${API_BASE_URL}/reports/${reportId}/download`;
      // const downloadUrl = `${API_BASE_URL}/reports/${reportId}/download`;

      const result = await RNFS.downloadFile({
        fromUrl: downloadUrl,
        toFile: filePath,
        headers: {
          Authorization: `Bearer ${token}`, // if required
        },
      }).promise;

      if (result.statusCode !== 200) {
        throw new Error("Download failed");
      }

      // 5️⃣ Open file
      await FileViewer.open(filePath, {
        showOpenWithDialog: true,
      });

    } catch (error: any) {
      console.error("Download error:", error);
    }
  };

  // const downloadReport = useCallback(
  //   async (
  //     reportId: string,
  //     reportName: string,
  //     format: string = "pdf"
  //   ): Promise<void> => {
  //     setLoading(true);
  //     setError(null);

  //     try {
  //       const TOKEN = await AsyncStorage.getItem("accessToken");

  //       const normalizeFormat = (f: string) =>
  //         f.replace(".", "").toLowerCase();

  //       const extensionMap: Record<string, string> = {
  //         excel: "xlsx",
  //         xlsx: "xlsx",
  //         pdf: "pdf",
  //         csv: "csv",
  //         json: "json",
  //       };

  //       const extension =
  //         extensionMap[normalizeFormat(format)] ?? "pdf";

  //       const baseName = reportName
  //         .replace(/\.(xlsx|xls|excel|pdf|csv|json)$/i, "")
  //         .replace(/[^a-zA-Z0-9_-]/g, "_");

  //       const { fs } = RNFetchBlob;
  //       const downloadDir = fs.dirs.DownloadDir;

  //       const path = `${downloadDir}/${baseName}.${extension}`;

  //       const mimeMap: Record<string, string> = {
  //         xlsx:
  //           "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  //         pdf: "application/pdf",
  //         csv: "text/csv",
  //         json: "application/json",
  //       };

  //       await RNFetchBlob.config({
  //         fileCache: true,
  //         appendExt: extension,
  //         addAndroidDownloads: {
  //           useDownloadManager: true,
  //           notification: true,
  //           path,
  //           title: `${baseName}.${extension}`,
  //           description: "Downloading report",
  //           mime: mimeMap[extension],
  //           mediaScannable: true,
  //         },
  //       }).fetch(
  //         "GET",
  //         `${API_BASE_URL}/reports/${reportId}/download`,
  //         {
  //           Authorization: `Bearer ${TOKEN}`,
  //         }
  //       );

  //       Toast.show({
  //         type: "success",
  //         text1: "Report downloaded successfully",
  //       });
  //     } catch (err: any) {
  //       setError(err?.message || "Download failed");
  //       Toast.show({
  //         type: "error",
  //         text1: "Download failed",
  //       });
  //     } finally {
  //       setLoading(false);
  //     }
  //   },
  //   []
  // );

  // Working code(15-01-2026)(if the file is present then same file not downloaded)
  const downloadReportBackup = useCallback(
    async (
      reportId: string,
      reportName: string,
      format: string = "pdf"
    ): Promise<void> => {
      setLoading(true);
      setError(null);

      try {
        // 1️⃣ Permission (Android < 13)
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) return;

        // 2️⃣ Download blob
        const blob: any = await getBlob(`/reports/${reportId}/download`);

        console.log("FORMAT FROM UI:", format);
        console.log("BLOB MIME TYPE:", blob?.type);

        // 3️⃣ Normalize format → extension
        const normalizeFormat = (f: string) =>
          f.replace(".", "").toLowerCase();

        const extensionMap: Record<string, string> = {
          excel: "xlsx",
          xlsx: "xlsx",
          pdf: "pdf",
          csv: "csv",
          json: "json",
        };

        const extension =
          extensionMap[normalizeFormat(format)] ?? "pdf";

        // 4️⃣ Clean file name (remove existing extensions)
        const stripExtension = (name: string) =>
          name.replace(/\.(xlsx|xls|excel|pdf|csv|json)$/i, "");

        const baseName = stripExtension(reportName);
        const safeName = baseName.replace(/[^a-zA-Z0-9_-]/g, "_");

        console.log("Extension", extension);

        // 5️⃣ File path
        const path =
          Platform.OS === "android"
            ? `${RNFS.DownloadDirectoryPath}/${safeName}.${extension}`
            : `${RNFS.DocumentDirectoryPath}/${safeName}.${extension}`;

        // 6️⃣ Convert Blob → Base64
        const base64Data: string = await new Promise((resolve, reject) => {
          const reader = new FileReader();

          reader.onloadend = () => {
            const result = reader.result as string;
            resolve(result.split(",")[1]); // remove data:*/*;base64,
          };

          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });

        // 7️⃣ Write file
        await RNFS.writeFile(path, base64Data, "base64");

        // // 8️⃣ Open file with forced MIME (CRITICAL FIX)
        // const mimeType =
        //   extension === "xlsx"
        //     ? "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        //     : extension === "pdf"
        //       ? "application/pdf"
        //       : extension === "csv"
        //         ? "text/csv"
        //         : undefined;

        await FileViewer.open(path, {
          showOpenWithDialog: true,
          // mimeType,
        });

        // 9️⃣ Success message
        Toast.show({
          type: "success",
          text1: "Report downloaded successfully",
        });
      } catch (err: any) {
        const errorMessage = err?.message || "Failed to download report";
        setError(errorMessage);

        Toast.show({
          type: "error",
          text1: errorMessage,
        });
      } finally {
        setLoading(false);
      }
    },
    [getBlob]
  );

  // new updated code where same file downloaded 
  const downloadReport = useCallback(
    async (
      reportId: string,
      reportName: string,
      format: string = "pdf"
    ): Promise<void> => {
      setLoading(true);
      setError(null);

      try {
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) return;

        const blob: any = await getBlob(`/reports/${reportId}/download`);

        const normalizeFormat = (f: string) =>
          f.replace(".", "").toLowerCase();

        const extensionMap: Record<string, string> = {
          excel: "xlsx",
          xlsx: "xlsx",
          pdf: "pdf",
          csv: "csv",
          json: "json",
        };

        const extension =
          extensionMap[normalizeFormat(format)] ?? "pdf";

        const stripExtension = (name: string) =>
          name.replace(/\.(xlsx|xls|excel|pdf|csv|json)$/i, "");

        const baseName = stripExtension(reportName)
          .replace(/[^a-zA-Z0-9_-]/g, "_");

        const directory =
          Platform.OS === "android"
            ? RNFS.DownloadDirectoryPath
            : RNFS.DocumentDirectoryPath;

        // 🔑 Generate unique file name like PC
        let filePath = `${directory}/${baseName}.${extension}`;
        let counter = 1;

        while (await RNFS.exists(filePath)) {
          filePath = `${directory}/${baseName}(${counter}).${extension}`;
          counter++;
        }

        // Convert blob → base64
        const base64Data: string = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const result = reader.result as string;
            resolve(result.split(",")[1]);
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });

        // Write file
        await RNFS.writeFile(filePath, base64Data, "base64");

        // Open downloaded file
        // await FileViewer.open(filePath, {
        //   showOpenWithDialog: true,
        // });

        Toast.show({
          type: "success",
          text1: "Report downloaded successfully",
        });
      } catch (err: any) {
        const errorMessage = err?.message || "Failed to download report";
        setError(errorMessage);

        Toast.show({
          type: "error",
          text1: errorMessage,
        });
      } finally {
        setLoading(false);
      }
    },
    [getBlob]
  );

  const downloadReport2 = useCallback(
    async (reportId: string, reportName: string, format: string = "pdf") => {
      setLoading(true);
      setError(null);

      try {
        const hasPermission = await requestStoragePermission();
        if (!hasPermission) return;

        const blob: any = await getBlob(`/reports/${reportId}/download`);

        console.log("FORMAT FROM UI:", format);

        // const normalizedFormat = format
        //   .toLowerCase()
        //   .replace(".", "")
        //   .replace("xlsx", "excel");

        const extensionMap: Record<string, string> = {
          excel: "xlsx",
          pdf: "pdf",
          csv: "csv",
          json: "json",
        };

        const extension = extensionMap[format] || "pdf";
        // const extension = extensionMap[normalizedFormat] || "pdf";

        const stripExtension = (name: string) =>
          name.replace(/\.(xlsx|xls|excel|pdf|csv|json)$/i, "");
        const baseName = stripExtension(reportName);
        const safeName = baseName.replace(/[^a-zA-Z0-9_-]/g, "_");

        // const safeName = reportName.replace(/[^a-zA-Z0-9_-]/g, "_");

        // const path =
        //   Platform.OS === "android"
        //     ? `${RNFS.ExternalDirectoryPath}/${safeName}.${extension}`
        //     : `${RNFS.DocumentDirectoryPath}/${safeName}.${extension}`;
        const path =
          Platform.OS === "android"
            ? `${RNFS.DownloadDirectoryPath}/${safeName}.${extension}`
            : `${RNFS.DocumentDirectoryPath}/${safeName}.${extension}`;

        const base64Data: string = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () =>
            resolve((reader.result as string).split(",")[1]);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });

        await RNFS.writeFile(path, base64Data, "base64");
        await FileViewer.open(path);

        Toast.show({
          type: "success",
          text1: "Report downloaded successfully",
        });
      } catch (err: any) {
        Toast.show({
          type: "error",
          text1: err.message || "Failed to download report",
        });
      } finally {
        setLoading(false);
      }
    },
    [getBlob]
  );

  const downloadReport1 = useCallback(
    async (
      reportId: string,
      reportName: string,
      format: string = "pdf"
    ): Promise<void> => {
      setLoading(true);
      setError(null);

      try {
        // 1️⃣ Download blob
        const blob: any = await getBlob(`/reports/${reportId}/download`);

        // 2️⃣ File name & path
        const safeName = reportName.replace(/[^a-zA-Z0-9_-]/g, "_");
        const extension = format || "pdf";

        const path =
          Platform.OS === "android"
            ? `${RNFS.DownloadDirectoryPath}/${safeName}.${extension}`
            : `${RNFS.DocumentDirectoryPath}/${safeName}.${extension}`;

        // 3️⃣ Convert Blob → base64 using FileReader
        const base64Data: string = await new Promise((resolve, reject) => {
          const reader = new FileReader();

          reader.onloadend = () => {
            const result = reader.result as string;
            resolve(result.split(",")[1]); // remove data:*/*;base64,
          };

          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });

        // 4️⃣ Write file
        await RNFS.writeFile(path, base64Data, "base64");

        // 5️⃣ Open file
        await FileViewer.open(path);

        Toast.show({
          type: "success",
          text1: "Report downloaded successfully",
        });
      } catch (err: any) {
        const errorMessage = err.message || "Failed to download report";
        setError(errorMessage);

        Toast.show({
          type: "error",
          text1: errorMessage,
        });

        throw err;
      } finally {
        setLoading(false);
      }
    },
    [getBlob]
  );

  const getReportHistory = useCallback(async (
    page: number = 1,
    limit: number = 10
  ): Promise<{ data: Report[]; pagination: any }> => {
    setLoading(true);
    setError(null);

    try {
      const response = await get(`/reports/history?page=${page}&limit=${limit}`);
      return response as { data: Report[]; pagination: any }; // ✅ type assertion instead of generic
    } catch (err: any) {
      const errorMessage = err.message || "Failed to fetch report history";
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [get]);


  const getReportData = useCallback(async (reportId: string): Promise<any> => {
    setLoading(true);
    setError(null);

    try {
      const response = await get(`/reports/${reportId}/data`);
      return response;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to fetch report data';
      setError(errorMessage);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [get]);

  return {
    generateReport,
    downloadReport,
    getReportHistory,
    getReportData,
    loading,
    error
  };
};
