// src/services/providerLimits.ts
export interface Provider {
    name: string;
    dailyLimit: number;
    recommendedBatchSize: number;
    recommendedDelay: number; // seconds
  }
  
  export class ProviderDetection {
    static detectProvider(host: string): Provider {
      const lowerHost = host.toLowerCase();
  
      if (lowerHost.includes("gmail")) {
        return {
          name: "Gmail",
          dailyLimit: 500, // Personal Gmail limit
          recommendedBatchSize: 20,
          recommendedDelay: 45,
        };
      } else if (lowerHost.includes("outlook") || lowerHost.includes("office365")) {
        return {
          name: "Outlook/Office 365",
          dailyLimit: 10000, // Enterprise limits vary
          recommendedBatchSize: 30,
          recommendedDelay: 30,
        };
      } else if (lowerHost.includes("amazonaws") || lowerHost.includes("ses")) {
        return {
          name: "Amazon SES",
          dailyLimit: 50000, // Depends on tier
          recommendedBatchSize: 50,
          recommendedDelay: 1, // SES handles high throughput
        };
      } else {
        return {
          name: "Custom SMTP",
          dailyLimit: 0, // Unknown
          recommendedBatchSize: 25,
          recommendedDelay: 30,
        };
      }
    }
  
    static calculateMaxContacts(host: string, hasNotification: boolean): number {
      const provider = this.detectProvider(host);
      
      // If limit is 0 (unlimited/unknown), return a safe high number
      if (provider.dailyLimit === 0) return 10000;
  
      // Reserve 1 for notification email if enabled
      const reserved = hasNotification ? 1 : 0;
      
      return Math.max(0, provider.dailyLimit - reserved);
    }
  }