(function() {
  /*global gs, data*/
  
  try {
    // Use StatusBaseAIAB for all infrastructure checks
    var status = new global.StatusAIAB();
    
    // Get all infrastructure statuses using new individual methods
    data.aiabServer = status.getAIABServerStatus();
    data.llmServer = status.getLLMServerStatus();
    data.midserver = status.getMidServerStatus();
    
    // Check if using demo server (getaiinabox.com)
    var aiabUrl = gs.getProperty('ai_in_a_box.config.server.aiab.url', '');
    data.isDemoServer = aiabUrl.indexOf('getaiinabox.com') >= 0;
    
    // Check LLM auth status
    var llmAuth = gs.getProperty('ai_in_a_box.config.server.llm.auth', '');
    data.llmAuthSet = llmAuth && llmAuth.length > 0;
    
    // Check if LLM URL is set (if not set, and using demo, it's handled by server)
    var llmUrl = gs.getProperty('ai_in_a_box.config.server.llm.url', '');
    data.llmUrlSet = llmUrl && llmUrl.length > 0;

    // Auth mode summary (never expose the secret itself)
    var aiabAuth = String(gs.getProperty('ai_in_a_box.config.server.aiiab.auth', '') || '').trim();
    if (!aiabAuth) {
      data.authMode = 'Not configured';
    } else if (aiabAuth.indexOf('acct_') === 0) {
      data.authMode = 'Single-key account auth (acct_)';
    } else {
      data.authMode = 'Legacy basic auth';
    }
    
  } catch (error) {
    data.error = 'Error checking infrastructure: ' + error.message;
    gs.error('AIAB Infrastructure Widget Error: ' + error.message);
  }
  
})();