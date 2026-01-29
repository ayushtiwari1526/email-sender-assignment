<script>
  import { page } from '$app/stores';
</script>

<aside class="w-64 bg-gray-900 text-white min-h-screen flex flex-col">
  <div class="p-6 text-2xl font-bold text-blue-400 border-b border-gray-800">
    Email Sender 🚀
  </div>

  <nav class="flex-1 p-4 space-y-2">
    <a 
      href="/dashboard" 
      class="block p-3 rounded hover:bg-gray-800 {$page.url.pathname === '/dashboard' ? 'bg-blue-900 text-blue-300' : ''}"
    >
      📊 Dashboard
    </a>
    <a 
      href="/send" 
      class="block p-3 rounded hover:bg-gray-800 {$page.url.pathname === '/send' ? 'bg-blue-900 text-blue-300' : ''}"
    >
      📧 Send Email
    </a>
    <a 
      href="/config" 
      class="block p-3 rounded hover:bg-gray-800 {$page.url.pathname === '/config' ? 'bg-blue-900 text-blue-300' : ''}"
    >
      ⚙️ SMTP Config
    </a>
    <a 
      href="/reports" 
      class="block p-3 rounded hover:bg-gray-800 {$page.url.pathname === '/reports' ? 'bg-blue-900 text-blue-300' : ''}"
    >
      📈 Reports
    </a>
  </nav>

  <div class="p-4 border-t border-gray-800">
    <button 
      class="w-full text-left p-2 hover:bg-red-900 rounded text-red-300"
      on:click={async () => {
        // Logout logic here later
        window.location.href = '/login';
      }}
    >
      🚪 Logout
    </button>
  </div>
</aside>