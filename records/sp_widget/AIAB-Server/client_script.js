api.controller = function() {
  /*global api*/
  var c = this;
  
  // Initialize controller
  c.data.ready = true;
  
  // Helper function to refresh server status
  c.refreshStatus = function() {
    c.server.refresh();
  };
  
  // Helper function to get status icon class for styling
  c.getStatusClass = function(status) {
    if (status && status.includes('✅')) return 'text-success';
    if (status && status.includes('🔥')) return 'text-danger';
    if (status && status.includes('⚠️')) return 'text-warning';
    if (status && status.includes('⚙️')) return 'text-info';
    if (status && status.includes('❓')) return 'text-muted';
    return 'text-default';
  };
  
  // Helper function to get clean status text without emoji for badges
  c.getCleanStatus = function(status) {
    if (!status) return '';
    return status.replace(/[✅🔥⚠️⚙️❓]/g, '').trim();
  };
};