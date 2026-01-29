<script lang="ts">
  import { onMount } from 'svelte';
  import { apiClient } from '$lib/api/client';

  let subject = '';
  let htmlContent = '';
  let selectedConfigId = '';
  let excelFile: FileList | null = null;
  
  let useBatch = false;
  let batchSize = 20;
  let batchDelay = 5; 
  
  let configs: any[] = [];
  let loading = false;
  let sending = false;

  onMount(async () => {
    try {
      loading = true;
      const res = await apiClient.fetch('/config/smtp');
      if (res.success && res.userConfigs) {
        configs = res.userConfigs;
        const def = configs.find((c: any) => c.is_default || c.isDefault);
        if (def) selectedConfigId = def.id;
        else if (configs.length > 0) selectedConfigId = configs[0].id;
      }
    } catch (err) {
      console.error("Config fetch error");
    } finally {
      loading = false;
    }
  });

  async function handleSend() {
    if (!selectedConfigId || !excelFile || !subject || !htmlContent) {
      alert("Please fill all fields!");
      return;
    }

    sending = true;
    try {
      const formData = new FormData();
      formData.append('configId', selectedConfigId);
      formData.append('subject', subject);
      formData.append('htmlContent', htmlContent);
      formData.append('excelFile', excelFile[0]);
      
      if (useBatch) {
        formData.append('useBatch', 'on');
        formData.append('batchSize', batchSize.toString());
        formData.append('batchDelay', batchDelay.toString());
      }

      await apiClient.postFormData('/send', formData);
      alert("🚀 Campaign Started Successfully!");
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      sending = false;
    }
  }
</script>

<div class="max-w-4xl mx-auto p-6">
  <h1 class="text-2xl font-bold mb-6">Send Bulk Email</h1>

  <div class="bg-white p-6 rounded-lg shadow space-y-4">
    <div>
      <label class="block font-medium mb-1">SMTP Account</label>
      <select bind:value={selectedConfigId} class="w-full p-2 border rounded">
        {#each configs as config}
          <option value={config.id}>{config.name} ({config.host})</option>
        {/each}
      </select>
    </div>

    <div class="grid grid-cols-2 gap-4">
      <div>
        <label class="block font-medium mb-1">Subject</label>
        <input type="text" bind:value={subject} class="w-full p-2 border rounded" />
      </div>
      <div>
        <label class="block font-medium mb-1">Excel File</label>
        <input type="file" accept=".xlsx,.csv" on:change={(e) => excelFile = e.currentTarget.files} class="w-full" />
      </div>
    </div>

    <div>
      <label class="block font-medium mb-1">Message (HTML)</label>
      <textarea bind:value={htmlContent} rows="6" class="w-full p-2 border rounded font-mono text-sm"></textarea>
    </div>

    <div class="flex items-center space-x-2">
      <input type="checkbox" id="batch" bind:checked={useBatch} />
      <label for="batch">Enable Batch Mode</label>
    </div>

    <button 
      on:click={handleSend} 
      disabled={sending}
      class="w-full bg-blue-600 text-white py-3 rounded font-bold hover:bg-blue-700 disabled:bg-gray-400"
    >
      {sending ? 'Processing...' : 'Start Sending'}
    </button>
  </div>
</div>