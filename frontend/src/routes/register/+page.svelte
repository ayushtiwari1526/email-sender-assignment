<script lang="ts">
  import { apiClient } from '$lib/api/client';
  
  let name = '';
  let email = '';
  let password = '';
  let errorMsg = '';
  let loading = false;

  async function handleRegister() {
    loading = true;
    errorMsg = '';
    
    try {
      // Backend Route: /auth/register
      const res = await apiClient.fetch('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password })
      });

      if (res.success) {
        alert("Account Created Successfully! 🎉\nPlease Login now.");
        window.location.href = '/login';
      }
    } catch (err: any) {
      errorMsg = err.message;
    } finally {
      loading = false;
    }
  }
</script>

<div class="min-h-screen flex items-center justify-center bg-gray-100">
  <div class="bg-white p-8 rounded-lg shadow-md w-96">
    <h1 class="text-2xl font-bold mb-6 text-center text-blue-600">Create Account</h1>
    
    {#if errorMsg}
      <div class="bg-red-100 text-red-700 p-3 rounded mb-4 text-sm border border-red-200">
        {errorMsg}
      </div>
    {/if}

    <div class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
        <input 
          type="text" 
          bind:value={name} 
          class="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none" 
          placeholder="John Doe"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
        <input 
          type="email" 
          bind:value={email} 
          class="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none" 
          placeholder="admin@example.com"
        />
      </div>
      
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
        <input 
          type="password" 
          bind:value={password} 
          class="w-full p-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:outline-none" 
          placeholder="Min 6 characters"
        />
      </div>

      <button 
        on:click={handleRegister} 
        disabled={loading}
        class="w-full bg-blue-600 text-white py-2 rounded font-semibold hover:bg-blue-700 disabled:bg-gray-400 transition duration-200"
      >
        {loading ? 'Creating Account...' : 'Sign Up'}
      </button>

      <div class="text-center text-sm mt-4 text-gray-500">
        Already have an account? <a href="/login" class="text-blue-600 hover:underline">Login here</a>
      </div>
    </div>
  </div>
</div>