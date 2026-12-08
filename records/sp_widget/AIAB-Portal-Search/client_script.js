api.controller = function($scope, $timeout) {
  var c = this;
  
  // Tool sys_ids for search
  var KNOWLEDGE_TOOL_ID = '69d910f783da32104d4fccb6feaad357';
  var CATALOG_TOOL_ID = '8bd9dcf783da32104d4fccb6feaad3e8';
  
  c.searchQuery = '';
  c.searching = false;
  c.searched = false;
  c.statusMessage = '';
  c.knowledgeResults = [];
  c.catalogResults = [];
  c.inferenceId = null;
  c.watcherChannel = null;
  
  c.handleKeypress = function(event) {
    if (event.keyCode === 13) {
      c.performSearch();
    }
  };
  
  c.performSearch = function() {
    if (!c.searchQuery || c.searchQuery.trim() === '') return;
    
    c.searching = true;
    c.searched = true;
    c.statusMessage = 'Creating search inference...';
    c.knowledgeResults = [];
    c.catalogResults = [];
    c.inferenceId = null;
    c.unsubscribe();
    
    // Create inference with specific search tools
    var ga = new GlideAjax('global.AjaxAIAB');
    ga.addParam('sysparm_name', 'createAIInference');
    ga.addParam('sysparm_type', 'generic');
    ga.addParam('sysparm_prompt', JSON.stringify([{
      role: 'user',
      content: 'Search for: ' + c.searchQuery.trim() + '\n\nUse the search_knowledge and search_catalog tools to find relevant information. Return your response as JSON in this exact format: {\"knowledge\": [{\"title\": \"...\", \"description\": \"...\", \"url\": \"...\"}], \"catalog\": [{\"name\": \"...\", \"description\": \"...\", \"url\": \"...\"}]}'
    }]));
    ga.addParam('sysparm_tools_included', KNOWLEDGE_TOOL_ID + ',' + CATALOG_TOOL_ID);
    
    ga.getXMLAnswer(function(response) {
      if (!response || response === '') {
        c.statusMessage = 'Error creating inference';
        c.searching = false;
        $scope.$apply();
        return;
      }
      
      c.inferenceId = response;
      c.statusMessage = 'Processing search...';
      c.subscribeToUpdates();
      $scope.$apply();
    });
  };
  
  // Watch record using AMB
  c.watchRecord = function(table, filter, callback) {
    try {
      function getFilterString(f) {
        return btoa(f.replace(/\^EQ/g, '').replace(/\^ORDERBY(?:DESC)?[^^]*/g, '').replace(/^GOTO/, '')).replace(/=/g, '-');
      }
      
      if (table === 'sys_amb_message' || table.startsWith('sys_rw')) return null;
      
      var amb = null;
      try { amb = top.window.top.g_ambClient; } catch (e) {}
      if (!amb) try { amb = window.parent.g_ambClient; } catch (e) {}
      if (!amb && typeof g_ambClient !== 'undefined') amb = g_ambClient;
      if (!amb) return null;
      
      var channelName = '/rw/default/' + table + '/' + getFilterString(filter);
      var watcherChannel = amb.getChannel(channelName);
      watcherChannel.subscribe(callback);
      amb.connect();
      return watcherChannel;
    } catch (e) {
      console.log('AIAB Search: AMB not available, will use polling');
      return null;
    }
  };
  
  // Subscribe to AMB for streaming updates
  c.subscribeToUpdates = function() {
    if (!c.inferenceId) return;
    
    var filter = 'sys_id=' + c.inferenceId;
    
    c.watcherChannel = c.watchRecord('u_ai_inference', filter, function(message) {
      $scope.$apply(function() {
        var record = message.data && message.data.record ? message.data.record : null;
        if (!record) return;
        
        var stateValue = record.u_state ? (record.u_state.value !== undefined ? record.u_state.value : record.u_state) : null;
        if (stateValue === 'requested') {
          c.statusMessage = 'Processing search...';
        }
        
        if (record.u_response) {
          var responseValue = record.u_response.value !== undefined ? record.u_response.value : record.u_response;
          c.processResponse(responseValue);
        }
        
        if (stateValue === 'finished' || stateValue === 'cancelled' || stateValue === 'error') {
          c.searching = false;
          c.statusMessage = '';
          c.unsubscribe();
        }
      });
    });
    
    if (!c.watcherChannel) {
      c.pollForResults();
    }
  };
  
  // Fallback polling
  c.pollForResults = function() {
    if (!c.inferenceId || !c.searching) return;
    
	var ga = new GlideAjax('global.AjaxAIAB');
    ga.addParam('sysparm_name', 'getAIInference');
    ga.addParam('sysparm_sys_id', c.inferenceId);
    
    ga.getXMLAnswer(function(response) {
      try {
        var result = JSON.parse(response);
        
        if (result.error) {
          c.statusMessage = 'Error: ' + result.error;
          c.searching = false;
          $scope.$apply();
          return;
        }
        
        if (result.state === 'finished') {
          c.processResponse(result.response);
          c.searching = false;
          c.statusMessage = '';
          $scope.$apply();
        } else if (result.state === 'error' || result.state === 'cancelled') {
          c.statusMessage = 'Search failed';
          c.searching = false;
          $scope.$apply();
        } else {
          $timeout(c.pollForResults, 1000);
        }
      } catch (e) {
        c.statusMessage = 'Error parsing response';
        c.searching = false;
        $scope.$apply();
      }
    });
  };
  
  // Unsubscribe from AMB
  c.unsubscribe = function() {
    if (c.watcherChannel) {
      try { c.watcherChannel.unsubscribe(); } catch (e) {}
      c.watcherChannel = null;
    }
  };
  
  // Process response - handles both JSON and markdown formats
  c.processResponse = function(responseText) {
    c.knowledgeResults = [];
    c.catalogResults = [];
    
    if (!responseText) return;
    
    // Try to parse as JSON first
    try {
      // Look for JSON block in markdown code fences
      var jsonMatch = responseText.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        var jsonResponse = JSON.parse(jsonMatch[1].trim());
        if (jsonResponse.knowledge) {
          c.knowledgeResults = jsonResponse.knowledge;
        }
        if (jsonResponse.catalog) {
          c.catalogResults = jsonResponse.catalog;
        }
        return;
      }
      
      // Try parsing the whole response as JSON
      var directJson = JSON.parse(responseText);
      if (directJson.knowledge) {
        c.knowledgeResults = directJson.knowledge;
      }
      if (directJson.catalog) {
        c.catalogResults = directJson.catalog;
      }
      return;
    } catch (e) {
      // Not JSON, parse as markdown
      c.parseMarkdownResponse(responseText);
    }
  };
  
  // Parse markdown format response
  c.parseMarkdownResponse = function(text) {
    var lines = text.split('\n');
    var currentSection = null;
    var currentItem = null;
    
    lines.forEach(function(line) {
      var trimmedLine = line.trim();
      
      // Detect section headers
      if (trimmedLine.toLowerCase().indexOf('knowledge') > -1 && trimmedLine.indexOf('###') === 0) {
        currentSection = 'knowledge';
        return;
      }
      if (trimmedLine.toLowerCase().indexOf('catalog') > -1 && trimmedLine.indexOf('###') === 0) {
        currentSection = 'catalog';
        return;
      }
      
      // Parse numbered list items
      var itemMatch = trimmedLine.match(/^\d+\.\s*(.+)/);
      if (itemMatch && currentSection) {
        currentItem = { title: '', description: '', url: '#' };
        if (currentSection === 'catalog') {
          currentItem = { name: '', description: '', url: '#' };
        }
        
        // Extract title/name from the line
        var content = itemMatch[1];
        
        // Check for markdown link [text](url)
        var linkMatch = content.match(/\[(.+?)\]\((.+?)\)/);
        if (linkMatch) {
          if (currentSection === 'knowledge') {
            currentItem.title = linkMatch[1];
          } else {
            currentItem.name = linkMatch[1];
          }
          currentItem.url = linkMatch[2];
        } else if (content.toLowerCase().indexOf('title:') > -1 || content.toLowerCase().indexOf('name:') > -1) {
          // Handle "Title: [text](url)" or "Name: [text](url)" format
          var fieldMatch = content.match(/(?:Title|Name):\s*(.+)/i);
          if (fieldMatch) {
            var fieldContent = fieldMatch[1];
            var fieldLinkMatch = fieldContent.match(/\[(.+?)\]\((.+?)\)/);
            if (fieldLinkMatch) {
              if (currentSection === 'knowledge') {
                currentItem.title = fieldLinkMatch[1];
              } else {
                currentItem.name = fieldLinkMatch[1];
              }
              currentItem.url = fieldLinkMatch[2];
            } else {
              if (currentSection === 'knowledge') {
                currentItem.title = fieldContent;
              } else {
                currentItem.name = fieldContent;
              }
            }
          }
        }
        
        // Add item to appropriate list
        if (currentSection === 'knowledge' && currentItem.title) {
          c.knowledgeResults.push(currentItem);
        } else if (currentSection === 'catalog' && currentItem.name) {
          c.catalogResults.push(currentItem);
        }
      }
      
      // Parse description lines
      if (currentItem && (trimmedLine.toLowerCase().indexOf('description:') === 0 || trimmedLine.toLowerCase().indexOf('**description**:') === 0)) {
        var descMatch = trimmedLine.match(/[Dd]escription:\s*(.+)/);
        if (descMatch) {
          currentItem.description = descMatch[1];
        }
      }
    });
    
    // Add portal URLs if missing
    c.knowledgeResults.forEach(function(article) {
      if (article.url === '#' || !article.url) {
        // Try to extract sys_id from URL
        var sysIdMatch = article.url && article.url.match(/sys_kb_id=([a-f0-9]+)/);
        if (sysIdMatch) {
          article.url = '/kb?id=kb_article_view&sysparm_article=' + sysIdMatch[1];
        }
      }
    });
    
    c.catalogResults.forEach(function(item) {
      if (item.url === '#' || !item.url) {
        var sysIdMatch = item.url && item.url.match(/sysparm_id=([a-f0-9]+)/);
        if (sysIdMatch) {
          item.url = '/sp?id=sc_cat_item&sys_id=' + sysIdMatch[1];
        }
      }
    });
  };
  
  c.hasResults = function() {
    return c.knowledgeResults.length > 0 || c.catalogResults.length > 0;
  };
  
  // Cleanup
  $scope.$on('$destroy', function() {
    c.unsubscribe();
  });
};
