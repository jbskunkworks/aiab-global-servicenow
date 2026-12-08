api.controller = function() {
  /*global api*/
  var c = this;
  
  // Simple controller - just manages the data display
  c.data.ready = true;
  
  // Optional: Add any client-side interactions
  c.openExternalLink = function(url) {
    if (url) {
      window.open(url, '_blank');
    }
  };
};