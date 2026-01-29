<script lang="ts">
  import { onMount } from 'svelte';
  import { apiClient } from '$lib/api/client';

  let stats = {
    pollNeeded: false,
    hasActiveBatch: false,
    activeBatchCount: 0,
    scheduledJobCount: 0
  };
  let loading = true;

  async function loadStats() {
    try {
      const res = await apiClient.fetch('/dashboard/poll-status');
      if (res.success) {
        stats = res.data;
      }
    } catch (error) {
      console.error("Failed to load dashboard stats", error);
    } finally {
      loading = false;
    }
  }

  onMount(() => {
    loadStats();
    // Refresh stats every 30 seconds
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  });
</script>

<h1 class="text-3xl font-bold mb-8 text-gray-800">Dashboard Overview</h1>

<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
  <div class="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
    <h3 class="text-gray-500 font-medium mb-2">Active Batches</h3>
    <div class="text-4xl font-bold text-blue-600">
      {loading ? '...' : stats.activeBatchCount}
    </div>
    <p class="text-sm text-gray-400 mt-2">Emails currently sending</p>
  </div>

  <div class="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
    <h3 class="text-gray-500 font-medium mb-2">Scheduled Jobs</h3>
    <div class="text-4xl font-bold text-purple-600">
      {loading ? '...' : stats.scheduledJobCount}
    </div>
    <p class="text-sm text-gray-400 mt-2">Campaigns waiting to run</p>
  </div>

  <div class="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
    <h3 class="text-gray-500 font-medium mb-2">System Status</h3>
    <div class="flex items-center mt-2">
      <span class="w-3 h-3 rounded-full bg-green-500 mr-2"></span>
      <span class="text-xl font-semibold text-gray-700">Operational</span>
    </div>
    <p class="text-sm text-gray-400 mt-2">Backend connection active</p>
  </div>
</div>

<div class="mt-8 bg-blue-50 p-6 rounded-lg border border-blue-100">
  <h2 class="text-xl font-semibold text-blue-800 mb-2">🚀 Ready to start?</h2>
  <p class="text-blue-600 mb-4">Upload your Excel file and start sending bulk emails.</p>
  <a href="/send" class="inline-block bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition">
    Create New Campaign
  </a>
</div>