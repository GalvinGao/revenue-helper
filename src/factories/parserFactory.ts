import type { ReportParser } from '../types/common';
import { GooglePlayParser } from '../parsers/googlePlayParser';

export type ReportSource = 'google-play' | 'app-store' | 'steam' | 'unknown';

interface ParserResult<T> {
  parser: ReportParser<T>;
  reportSource: string;
  sourceType: ReportSource;
}

export class ParserFactory {
  static detectAndCreateParser(file: File, headers?: string[]): ParserResult<any> {
    const fileName = file.name.toLowerCase();
    
    // Detect Google Play reports
    if (this.isGooglePlayReport(fileName, headers)) {
      return {
        parser: new GooglePlayParser(),
        reportSource: 'Google Play Console',
        sourceType: 'google-play',
      };
    }
    
    // Future parsers can be added here:
    // if (this.isAppStoreReport(fileName, headers)) {
    //   return {
    //     parser: new AppStoreParser(),
    //     reportSource: 'App Store Connect',
    //     sourceType: 'app-store',
    //   };
    // }
    
    // Default to Google Play for now
    return {
      parser: new GooglePlayParser(),
      reportSource: 'Google Play Console (Auto-detected)',
      sourceType: 'google-play',
    };
  }

  private static isGooglePlayReport(fileName: string, headers?: string[]): boolean {
    // Check filename patterns
    if (fileName.includes('salesreport') || fileName.includes('google-play')) {
      return true;
    }
    
    // Check headers if available
    if (headers) {
      const googlePlayHeaders = [
        'Order Number',
        'Currency of Sale',
        'Charged Amount',
        'Financial Status',
        'Product ID',
      ];
      
      const matchedHeaders = googlePlayHeaders.filter(header => 
        headers.some(h => h.includes(header))
      );
      
      // If most headers match, it's likely a Google Play report
      return matchedHeaders.length >= 3;
    }
    
    return false;
  }

  // Future methods for other platforms:
  // private static isAppStoreReport(fileName: string, headers?: string[]): boolean {
  //   // Implementation for App Store Connect reports
  //   return false;
  // }
  
  // private static isSteamReport(fileName: string, headers?: string[]): boolean {
  //   // Implementation for Steam reports
  //   return false;
  // }
}