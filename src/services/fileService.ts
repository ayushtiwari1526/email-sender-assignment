import * as XLSX from 'xlsx'; // ✅ Star import zaroori hai
import type { Contact } from '../types';

export const FileService = {
  // Ab hum file path nahi, seedha 'Buffer' (Data) lenge
  async parseExcelFile(buffer: Uint8Array): Promise<Contact[]> {
    try {
      console.log("📂 Parsing Excel File...");
      
      // 1. Buffer se read karein (No file path needed)
      const workbook = XLSX.read(buffer, { type: 'array' });
      
      // 2. Sheet nikalein
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];

      // 3. JSON mein convert karein
      const jsonData = XLSX.utils.sheet_to_json(worksheet) as any[];

      // 4. Data Clean karein
      return jsonData.map(row => {
        const cleanRow: any = {};
        Object.keys(row).forEach(key => {
          cleanRow[key.trim()] = row[key];
        });
        return cleanRow as Contact;
      });

    } catch (error: any) {
      console.error("❌ Excel Parse Error:", error);
      throw new Error(`Excel Parse Failed: ${error.message}`);
    }
  },

  // Ye function bas error na aaye isliye rakha hai (Empty)
  async saveUploadedFile(fileData: Uint8Array, fileName: string): Promise<string> {
    return fileName;
  }
};