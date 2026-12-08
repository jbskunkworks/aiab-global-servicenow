(function() {
  // Get instance and server information
  data.instanceName = gs.getProperty('instance_name');
  
  // Get URLs and strip https:// prefix
  var aiabUrl = gs.getProperty('ai_in_a_box.config.server.aiab.url') || '';
  var llmUrl = gs.getProperty('ai_in_a_box.config.server.llm.url') || '';
  
  // Remove https:// and http:// prefixes
  data.aiabUrl = aiabUrl.replace(/^https?:\/\//, '');
  data.llmUrl = llmUrl.replace(/^https?:\/\//, '');
})();