const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const apiClient = {
  // 1. JSON Requests (Login, Config Save ke liye)
  async fetch(endpoint: string, options?: RequestInit) {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
    });

    // Pehle text mein response lo, taaki agar JSON na ho to crash na ho
    const text = await res.text();
    
    try {
      const data = JSON.parse(text); // Ab parse karo
      if (!res.ok) throw new Error(data.message || 'Something went wrong');
      return data;
    } catch (e) {
      // Agar JSON parse fail ho, to Text error dikhao
      throw new Error(text || `Server Error: ${res.status}`);
    }
  },

  // 2. File Uploads (Send Email ke liye)
  async postFormData(endpoint: string, formData: FormData) {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      body: formData,
      credentials: 'include',
    });

    const text = await res.text();
    try {
      const data = JSON.parse(text);
      if (!res.ok) throw new Error(data.message || 'Upload failed');
      return data;
    } catch (e) {
      throw new Error(text || `Server Error: ${res.status}`);
    }
  }
};