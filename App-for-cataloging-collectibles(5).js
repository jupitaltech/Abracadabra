import * as XLSX from 'xlsx';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

export const exportToExcel = async (data) => {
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
  await Sharing.shareAsync(uri);
};