import * as XLSX from 'xlsx';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

// Builds the Excel workbook from { category: [items] } and writes it to a
// file in the app's document directory. Returns the file URI so callers
// can choose how to deliver it (email attachment, share sheet, ...).
// (Phase 2: split out of exportToExcel so the Results screen can attach
// the same file to an email via expo-mail-composer.)
export const buildExcelFile = async (data) => {
  const wb = XLSX.utils.book_new();

  Object.keys(data).forEach(category => {
    if (data[category].length > 0) {
      const ws = XLSX.utils.json_to_sheet(data[category]);
      XLSX.utils.book_append_sheet(wb, ws, category);
    }
  });

  const wbout = XLSX.write(wb, { type: 'base64', bookType: 'xlsx' });
  const uri = FileSystem.documentDirectory + 'ABRACADABRA_Export.xlsx';
  await FileSystem.writeAsStringAsync(uri, wbout, { encoding: FileSystem.EncodingType.Base64 });
  return uri;
};

export const exportToExcel = async (data) => {
  const uri = await buildExcelFile(data);
  await Sharing.shareAsync(uri);
};
