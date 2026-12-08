/**
 * AjaxAIAB - Customer-extensible AJAX handler for AI in a Box
 * 
 * This class extends AjaxBaseAIAB. Customers can override methods here
 * to customize behavior (e.g., custom chat prompts, inference handling).
 * 
 * DO NOT edit AjaxBaseAIAB - your changes will be overwritten on upgrade.
 * Instead, override methods in this class.
 * 
 * Example override:
 *   _buildUserContext: function() {
 *       // Call parent method first
 *       var context = AjaxBaseAIAB.prototype._buildUserContext.call(this);
 *       // Add custom context
 *       context += '\n- Custom Field: value';
 *       return context;
 *   }
 */
var AjaxAIAB = Class.create();
AjaxAIAB.prototype = Object.extendsObject(AjaxBaseAIAB, {
    // Override methods here to customize behavior
    type: 'AjaxAIAB'
});
export default {
  "sys_id": "efdd7329838f36504d4fccb6feaad3f5",
  "table": "sys_script_include",
  "fields": {
    "access": "public",
    "client_callable": "true",
    "name": "AjaxAIAB",
  },
  "script": AjaxAIAB,
};
