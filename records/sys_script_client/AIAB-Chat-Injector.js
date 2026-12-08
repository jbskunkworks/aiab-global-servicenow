function onLoad() {
  try {
    console.log('AIAB Chat Injector: Starting');
    
    // Skip if already injected
    if (top.document.querySelector('#aiab-chat-iframe')) return;
    
    var table = g_form.getTableName();
    var sysId = g_form.getUniqueValue();
    var display = g_form.getValue('number') || '';
    
    var src = '/aiab?id=aiab_chat';
    src += '&record_table=' + encodeURIComponent(table);
    src += '&record_sys_id=' + encodeURIComponent(sysId);
    if (display) src += '&record_display=' + encodeURIComponent(display);
    
    // Size constants
    var BUTTON_WIDTH = '140px';
    var BUTTON_HEIGHT = '80px';
    var NORMAL_WIDTH = '420px';
    var NORMAL_HEIGHT = '560px';
    var WIDE_WIDTH = '640px';
    var WIDE_HEIGHT = '640px';
    var SNOOZED_WIDTH = '60px';
    var SNOOZED_HEIGHT = '60px';
    
    // Create iframe - START WITH BUTTON SIZE ONLY
    var iframe = top.document.createElement('iframe');
    iframe.id = 'aiab-chat-iframe';
    iframe.src = src;
    // Key fix: Start with button size, position at bottom-right, use pointer-events:auto only when needed
    iframe.style.cssText = 'position:fixed;bottom:20px;right:20px;width:' + BUTTON_WIDTH + ';height:' + BUTTON_HEIGHT + ';border:none;z-index:10000;background:transparent;pointer-events:auto;transition:width 0.2s,height 0.2s;';
    iframe.setAttribute('allowtransparency', 'true');
    
    top.document.body.appendChild(iframe);
    console.log('AIAB Chat Injector: Iframe injected');
    
    // Listen for messages from the widget to resize iframe
    top.window.addEventListener('message', function(event) {
      if (!event.data || event.data.type !== 'aiab-chat-state') return;
      
      var chatIframe = top.document.getElementById('aiab-chat-iframe');
      if (!chatIframe) return;
      
      console.log('AIAB Chat Injector: Received state', event.data);
      
      if (event.data.isSnoozed) {
        // Snoozed - tiny button in corner
        chatIframe.style.width = SNOOZED_WIDTH;
        chatIframe.style.height = SNOOZED_HEIGHT;
        chatIframe.style.bottom = '20px';
        chatIframe.style.right = '20px';
      } else if (event.data.isOpen) {
        // Open - full dialog, positioned from bottom-right corner
        if (event.data.isWide) {
          chatIframe.style.width = WIDE_WIDTH;
          chatIframe.style.height = WIDE_HEIGHT;
        } else {
          chatIframe.style.width = NORMAL_WIDTH;
          chatIframe.style.height = NORMAL_HEIGHT;
        }
        chatIframe.style.bottom = '20px';
        chatIframe.style.right = '20px';
      } else {
        // Closed - just the button
        chatIframe.style.width = BUTTON_WIDTH;
        chatIframe.style.height = BUTTON_HEIGHT;
        chatIframe.style.bottom = '20px';
        chatIframe.style.right = '20px';
      }
    });
    
  } catch(error) {
    console.log('AIAB Chat Injector: Error', error);
  }
}
export default {
  "sys_id": "775a45e283aeb2104d4fccb6feaad3cb",
  "table": "sys_script_client",
  "fields": {
    "applies_extended": "true",
    "isolate_script": "true",
    "name": "AIAB Chat Injector",
    "table": "task",
    "type": "onLoad",
  },
  "script": onLoad,
};
