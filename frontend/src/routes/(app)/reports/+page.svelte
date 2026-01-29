<script lang="ts">
  import { onMount } from 'svelte';
  import { apiClient } from '$lib/api/client';

  let reports: any[] = [];
  let loading = true;
  let errorMessage = "";

  onMount(async () => {
    console.log("🔄 Fetching Reports..."); // Console mein dikhega

    try {
      // API Call
      const res = await apiClient.fetch('/reports'); 
      console.log("📦 Data from Backend:", res); // Console mein check karo kya aaya

      if (res.success) {
        reports = res.reports;
        if (reports.length === 0) {
            console.log("⚠️ Data aaya hai par list khali hai.");
        }
      } else {
        errorMessage = res.message || "Failed to load reports";
      }
    } catch (err: any) {
      console.error("❌ Error fetching reports:", err);
      errorMessage = "Server connection failed. Check console.";
    } finally {
      loading = false;
    }
  });
</script>

<div class="max-w-6xl mx-auto p-6">
  <h1 class="text-3xl font-bold text-gray-800 mb-6">Email Reports 📊</h1>

  {#if errorMessage}
    <div class="bg-red-100 text-red-700 p-4 rounded mb-4 border border-red-200">
      Error: {errorMessage} <br>
      <small>(Try Logging out and Logging in again)</small>
    </div>
  {/if}

  <div class="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
    <table class="w-full text-left border-collapse">
      <thead class="bg-gray-50 border-b border-gray-200">
        <tr>
          <th class="p-4 font-semibold text-gray-600">Date</th>
          <th class="p-4 font-semibold text-gray-600">Email</th>
          <th class="p-4 font-semibold text-gray-600">Subject</th>
          <th class="p-4 font-semibold text-gray-600">Status</th>
        </tr>
      </thead>
      <tbody>
        {#if loading}
          <tr><td colspan="4" class="p-6 text-center text-gray-500">Loading data...</td></tr>
        {:else if reports.length === 0}
          <tr><td colspan="4" class="p-6 text-center text-gray-500">No emails found in database.</td></tr>
        {:else}
          {#each reports as log}
            <tr class="border-b border-gray-100 hover:bg-gray-50 transition">
              <td class="p-4 text-sm text-gray-600">
                {new Date(log.created_at).toLocaleString()}
              </td>
              <td class="p-4 font-medium text-gray-800">{log.email}</td>
              <td class="p-4 text-sm text-gray-600">{log.subject}</td>
              <td class="p-4">
                {#if log.status === 'Sent'}
                  <span class="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-bold">✅ Sent</span>
                {:else}
                  <span class="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-bold">❌ Failed</span>
                  <p class="text-xs text-red-500 mt-1">{log.error_message}</p>
                {/if}
              </td>
            </tr>
          {/each}
        {/if}
      </tbody>
    </table>
  </div>
</div>