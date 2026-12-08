(function() {
  /*global gs, data, input, console*/
  
  // This widget exposes no setup or background execution actions.
  if (input && input.action) {
    data.result = {success:false, message:'Unsupported action'};
    return;
  }

  // Normal widget load
  try {
    var status = new global.StatusAIAB();
    
    // Features - filter out MID Server (shown in Infrastructure widget)
    var allFeatures = status.featuresAndProperties;
    data.features = [];
    for (var i = 0; i < allFeatures.length; i++) {
      var feature = allFeatures[i];
      if (feature.label && feature.label.toLowerCase().indexOf('mid') >= 0) {
        continue;
      }
      data.features.push(feature);
    }
    
  } catch (error) {
    data.error = 'Error loading settings: ' + error.message;
  }

  // Definitions and current-actor runtime eligibility are separate facts.
  // Do not serialize catalog entries, audience memberships or skill content.
  data.catalogCounts = {
    tools: {configured:null, active:null, available:null},
    skills: {configured:null, active:null, available:null}
  };
  if (gs.hasRole('admin')) {
    readDefinitionCounts('u_ai_tool', data.catalogCounts.tools);
    readDefinitionCounts('u_ai_skill', data.catalogCounts.skills);
  }
  try {
    var catalog = new global.CatalogPolicyAIAB().index();
    if (catalog && Array.isArray(catalog.tools) && Array.isArray(catalog.skills)) {
      data.catalogCounts.tools.available = catalog.tools.length;
      data.catalogCounts.skills.available = catalog.skills.length;
    }
  } catch (catalogError) {
    // Unknown is not zero. Definition counts remain independently useful.
  }

  function readDefinitionCounts(table, counts) {
    try {
      var records = new GlideRecordSecure(table);
      var configured = 0, active = 0;
      records.query();
      while (records.next()) {
        if (!records.canRead()) continue;
        var activeField = records.getElement('u_active');
        if (!records.isValidField('u_active') || !activeField.canRead()) return;
        configured++;
        if (['true','1'].indexOf(String(records.getValue('u_active'))) >= 0) active++;
      }
      counts.configured = configured;
      counts.active = active;
    } catch (countError) {
      // Keep null rather than claiming an unreadable catalog is empty.
    }
  }

})();
