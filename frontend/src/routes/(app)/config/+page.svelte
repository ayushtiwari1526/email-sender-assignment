<script lang="ts">
  import { onMount } from 'svelte';
  import { apiClient } from '$lib/api/client';

  let configs: any[] = [];
  let name = '', host = '', port = 587, user = '', pass = '', from_email = '', from_name = '';
  let secure = false, is_default = true;
  let loading = false;

  async function loadConfigs() {
    const res = await apiClient.fetch('/config/smtp');
    if (res.success) configs = res.userConfigs;
  }

 // Is function ko apne config/+page.svelte mein update karein
async function handleSubmit() {
    loading = true;
    try {
      // Endpoint check: Backend mein route 'app.route("/", configRoutes)' hona chahiye
      const res = await apiClient.fetch('/config/smtp', {
        method: 'POST',
        body: JSON.stringify({ 
          name, 
          host, 
          port: Number(port), // Ensure number
          secure, 
          user, 
          pass, 
          from_email, 
          from_name, 
          is_default 
        })
      });
      
      if (res.success) {
        alert("SMTP Configuration Saved! ✅");
        name = ''; host = ''; user = ''; pass = ''; from_email = ''; from_name = '';
        await loadConfigs(); // List refresh karein
      }
    } catch (err: any) {
      alert("❌ Error: " + err.message);
    } finally {
      loading = false;
    }
}

  onMount(loadConfigs);
</script>

<div class="max-w-5xl mx-auto p-6">
  <h1 class="text-3xl font-bold mb-8 text-gray-800">SMTP Settings</h1>

  <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
    <div class="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h2 class="text-xl font-semibold mb-6">Add New Configuration</h2>
      <div class="grid grid-cols-2 gap-4">
        <div class="col-span-2">
          <label class="block text-sm font-medium mb-1">Friendly Name (e.g. My Gmail)</label>
          <input bind:value={name} class="w-full p-2 border rounded" placeholder="Main Business Email" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">SMTP Host</label>
          <input bind:value={host} class="w-full p-2 border rounded" placeholder="smtp.gmail.com" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Port</label>
          <input type="number" bind:value={port} class="w-full p-2 border rounded" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Username</label>
          <input bind:value={user} class="w-full p-2 border rounded" placeholder="your@email.com" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Password / App Password</label>
          <input type="password" bind:value={pass} class="w-full p-2 border rounded" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Sender Email</label>
          <input bind:value={from_email} class="w-full p-2 border rounded" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-1">Sender Name</label>
          <input bind:value={from_name} class="w-full p-2 border rounded" />
        </div>
      </div>
      <button on:click={handleSubmit} disabled={loading} class="mt-6 w-full bg-blue-600 text-white py-3 rounded-lg font-bold hover:bg-blue-700">
        {loading ? 'Saving...' : 'Save Configuration'}
      </button>
    </div>

    <div class="bg-gray-50 p-6 rounded-xl border border-gray-200">
      <h2 class="text-xl font-semibold mb-4">Saved Accounts</h2>
      {#each configs as cfg}
        <div class="bg-white p-4 rounded shadow-sm mb-3 border-l-4 border-blue-500">
          <p class="font-bold">{cfg.name}</p>
          <p class="text-sm text-gray-500">{cfg.user}</p>
        </div>
      {/each}
    </div>
  </div>
</div>